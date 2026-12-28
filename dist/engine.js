/* Tougaigu — deterministic infinite-stage arena simulation and 2D fallback renderer. */
import { castStance } from './hero-cast.js';
import {
  ASTRAL_COVENANT_TRIALS,
  ASTRAL_FIELD_RELICS,
  ASTRAL_SHRINE_TRINITY,
  BIOME_SCENIC_WONDERS,
  CHAMPION_GRAND_REGALIA,
  CHAPTER_CELESTIAL_PHENOMENA,
  ELEMENTAL_CHAMPION_AFFIXES,
  ELEMENTAL_GRAND_CONVERGENCE,
  ELEMENTAL_RESONANCE_NEXUSES,
  ENEMIES,
  QUAD_HYPER_APOTHEOSIS,
  evaluateComboTempoTier,
  evaluateExpeditionMilestone,
  evaluateGrandConvergence,
  evaluateHyperWeaponDuets,
  evaluateQuadHyperApotheosis,
  evaluateRelicResonanceTree,
  getAstralCovenantTrial,
  getAstralFieldRelic,
  getBiomeGuardianTurret,
  getBiomeMonsterProfile,
  getBiomeScenicWonder,
  getBossElementalWard,
  getCelestialPhenomenon,
  getChampionTrophySigil,
  getElementDamageProfile,
  getElementalChampionAffix,
  getElementalResonanceNexus,
  getShrineElementalBlessing,
  getEnemyElementProfile,
  getFamiliarUnisonUltimate,
  getHeroArsenalProfile,
  getHeroDashWake,
  getHeroElementProfile,
  getHeroFamiliarSpirit,
  getHeroSkillAwakening,
  getInfiniteBossNarrative,
  getInfiniteBossProfile,
  getInfiniteStageNarrative,
  getWaveAnnouncement,
  resolveElementalReaction,
} from './content.js';

export { getWaveAnnouncement };

const TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, t) => a + (b - a) * t;
const COLORS = { ink: '#171321', bone: '#f4ddb2', orange: '#ff905c', mint: '#8ee1c1', lilac: '#b29aee', rose: '#f47c98' };
const BOSS_OPENING_TIMES = [90, 180, 300];
const COMBO_DURATION = 3.4;

function getBossArrivalTime(stage) {
  return BOSS_OPENING_TIMES[stage - 1] ?? (300 + (stage - 3) * 105);
}

/** 文字在投影后的屏幕坐标中排列，避免镜头旋转、缩放把不同世界位置的战技提示压在一起。 */
export function drawCombatLabels(c, game, project) {
  const { labels, width, height, reducedMotion } = game;
  if (!labels.length) return;
  const compact = width < 640 || height <= 540;
  const size = compact ? 14 : 17;
  const step = size + 10;
  const limit = Math.max(48, Math.min(width - 20, compact ? 212 : 308));
  const placed = [];
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  // 先画普通伤害，只为较少的大字测量宽度。近处没有空位时优先保留最新的消息。
  c.font = '700 12px system-ui,sans-serif';
  for (let pass = 0; pass < 2; pass++) {
    if (pass) c.font = `800 ${size}px system-ui,sans-serif`;
    for (let i = labels.length - 1; i >= 0; i--) {
      const q = labels[i];
      if (Boolean(q.big) !== Boolean(pass)) continue;
      const rise = reducedMotion ? 0 : (0.65 - clamp(q.life, 0, 0.65)) * 34;
      const point = project(q.x, q.y, 34 + rise);
      if (!point || point[0] < -12 || point[0] > width + 12 || point[1] < -12 || point[1] > height + 12) continue;
      let [x, y] = point;
      let text = q.text, span = limit;
      c.globalAlpha = Math.min(1, q.life * 4);
      if (q.big) {
        const area = q.castCaption && game.cb?.getCastSpace?.(width, height);
        if (area) {
          span = Math.min(limit, area.right - area.left);
          if (span < 146) text = q.castCaption;
        }
        const w = Math.min(span, (c.measureText?.(text)?.width || 64) + 16);
        const half = w / 2;
        x = clamp(x, half + (area?.left ?? 8), (area?.right ?? width - 8) - half);
        const ceiling = area?.top ?? (height <= 540 ? 70 : 82);
        const base = Math.min(y - 16, height - step);
        y = Math.max(ceiling, base - (q.row || 0) * step);
        // 搜索范围只限于锚点上方四行，不能把战果贴到不相干的敌人身上。
        for (let row = 0; row < 4; row++) {
          if (!placed.some(p => Math.abs(p.x - x) < p.half + half + 4 && Math.abs(p.y - y) < step)) break;
          y -= step;
        }
        if (y < ceiling || y > base + step || y < base - step * 3) continue;
        placed.push({ x, y, half });
        if (typeof c.roundRect === 'function') {
          c.fillStyle = '#0b1634e6';
          c.beginPath(); c.roundRect(x - half, y - (size + 6) / 2, w, size + 6, 10); c.fill();
          c.strokeStyle = q.color; c.lineWidth = .8; c.stroke();
        }
      }
      c.strokeStyle = '#08122e';
      c.lineWidth = q.big ? 2.4 : 3.2;
      c.fillStyle = q.color;
      c.strokeText(text, x, y, span - 16);
      c.fillText(text, x, y, span - 16);
    }
  }
  c.restore();
}

/** 返回环绕星灵的唯一世界轨道几何，碰撞、2D 与 3D 必须共享同一时间、速度和半径。 */
export function getPlayerOrbitState(time = 0, rank = 0, evolved = false, hasBastionDuet = false) {
  const count = Math.max(0, Math.trunc(Number(rank) || 0));
  const speed = (evolved ? 3.1 : 2.2) * (hasBastionDuet ? 1.45 : 1);
  return { count, speed, angle: (Number(time) || 0) * speed, radius: evolved ? 96 : 77 };
}

export const UPGRADE_CAPS = Object.freeze({ damage: 5, haste: 5, speed: 5, vitality: 5, regen: 5, magnet: 5, multishot: 3, pierce: 3, crit: 5, orbit: 4, lightning: 4, blast: 4, freeze: 4, vampirism: 5, shield: 4, luck: 5, range: 5, size: 5 });
export const ASTRAL_SHRINES = Object.freeze([
  { kind: 'frenzy', name: '星怒圣坛', color: '#ffb84d', desc: '10秒星怒狂飙：攻速翻倍 · 暴击提升' },
  { kind: 'radiance', name: '星泉圣坛', color: '#6ef2c5', desc: '回复 45% 生命并赐予 1 层星辉圣盾' },
  { kind: 'wealth', name: '聚星圣坛', color: '#7ad8ff', desc: '全屏吸星 + 喷涌高阶金星与经验加成' },
]);

export const WORLD_BIOMES = Object.freeze({
  sanctuary: Object.freeze({ id: 'sanctuary', name: '猎户创世星云', color: '#7ad4ff', shortBuff: '经验 +6%', zenith: '#0d1f48', mid: '#07112b', abyss: '#020510' }),
  observatory: Object.freeze({ id: 'observatory', name: '仙女银心星流', color: '#92c8ff', shortBuff: '战技冷却 +18%', zenith: '#102452', mid: '#081432', abyss: '#030613' }),
  market: Object.freeze({ id: 'market', name: '玫瑰超新星遗迹', color: '#ffc266', shortBuff: '攻速 +10%', zenith: '#2c162b', mid: '#160b1d', abyss: '#06040d' }),
  harbor: Object.freeze({ id: 'harbor', name: '礁湖暗尘星渊', color: '#6ee2ff', shortBuff: '冲刺冷却 +18%', zenith: '#0b2648', mid: '#06152c', abyss: '#020611' }),
  emerald: Object.freeze({ id: 'emerald', name: '船底极光星帷', color: '#5ce8d8', shortBuff: '自愈 +0.45/s', zenith: '#0a2b3c', mid: '#051724', abyss: '#02070e' }),
  frost: Object.freeze({ id: 'frost', name: '昴宿冰晶星团', color: '#9eeeff', shortBuff: '移速 +10% · 霜缓', zenith: '#112c56', mid: '#081834', abyss: '#030714' }),
  forge: Object.freeze({ id: 'forge', name: '面纱炽焰星云', color: '#ffad48', shortBuff: '伤害 +15% · 暴击 +6%', zenith: '#2c1426', mid: '#150a1b', abyss: '#05030c' }),
  necropolis: Object.freeze({ id: 'necropolis', name: '马头暗分子云', color: '#d896ff', shortBuff: '拾取 +45 · 经验 +12%', zenith: '#1c1444', mid: '#0d0a26', abyss: '#03030f' }),
});

/** 根据世界坐标与平滑星云曲率确定当前所处的八大深空星域及其战术增益配置。 */
export function getWorldBiome(x = 0, y = 0) {
  const px = Number(x) || 0, py = Number(y) || 0;
  const wx = px + Math.sin(py * 0.0016) * 140;
  const wy = py + Math.cos(px * 0.0013) * 140;
  if (Math.hypot(wx, wy) < 310) return WORLD_BIOMES.sanctuary;
  if (Math.abs(wx) < 240 && wy <= -310) return WORLD_BIOMES.observatory;
  if (wx >= 310 && Math.abs(wy) < 240) return WORLD_BIOMES.market;
  if ((Math.abs(wx) < 240 && wy >= 310) || (wx <= -310 && Math.abs(wy) < 240)) return WORLD_BIOMES.harbor;
  if (wx >= 0 && wy < 0) return WORLD_BIOMES.emerald;
  if (wx < 0 && wy < 0) return WORLD_BIOMES.frost;
  if (wx >= 0 && wy >= 0) return WORLD_BIOMES.forge;
  return WORLD_BIOMES.necropolis;
}

const HEROES = {
  bone: { hp: 110, damage: 20, speed: 185, interval: .68, dash: 4.2, crit: .08, skillMax: 11.5, skillName: '旋风骨锤' },
  witch: { hp: 85, damage: 17, speed: 180, interval: .72, dash: 4.2, crit: .08, skillMax: 12.0, skillName: '极寒冰星阵' },
  rogue: { hp: 90, damage: 17, speed: 215, interval: .61, dash: 3.2, crit: .16, skillMax: 10.5, skillName: '幻影千刃舞' },
  paladin: { hp: 150, damage: 27, speed: 205, interval: .64, dash: 3.8, crit: .12, skillMax: 12.0, skillName: '圣域天罚锤' },
  corsair: { hp: 138, damage: 34, speed: 226, interval: .58, dash: 3.4, crit: .18, skillMax: 11.5, skillName: '皇家舰炮轰炸' },
  archon: { hp: 156, damage: 42, speed: 242, interval: .53, dash: 3.1, crit: .22, skillMax: 11.0, skillName: '九霄万雷引' },
  seraph: { hp: 182, damage: 52, speed: 258, interval: .49, dash: 2.9, crit: .26, skillMax: 11.5, skillName: '炽天六翼圣裁' },
  sovereign: { hp: 218, damage: 64, speed: 276, interval: .45, dash: 2.7, crit: .32, skillMax: 11.0, skillName: '万象双龙灭世' },
  xiyin: { hp: 236, damage: 70, speed: 282, interval: .44, dash: 2.6, crit: .34, skillMax: 10.5, skillName: '雪鲸沧海潮汐' },
  linxue: { hp: 252, damage: 76, speed: 290, interval: .42, dash: 2.5, crit: .38, skillMax: 10.5, skillName: '霜鹿极光箭雨' },
  miaoxing: { hp: 268, damage: 84, speed: 298, interval: .40, dash: 2.4, crit: .42, skillMax: 10.0, skillName: '九喵虹星狂欢' },
  yaohua: { hp: 290, damage: 92, speed: 305, interval: .38, dash: 2.4, crit: .45, skillMax: 10.0, skillName: '金葵炽阳盛典' },
};

const ENEMY_BASE_STATS = Object.freeze({
  ghost: [18, 48, 13, 9, 4],
  bat: [15, 90, 12, 7, 4],
  pikamouse: [22, 66, 13, 8, 5],
  snowking: [30, 46, 16, 9, 6],
  tmallcat: [26, 56, 14, 9, 6],
  jddog: [24, 78, 13, 10, 6],
  strawpirate: [28, 68, 14, 10, 6],
  ggbondpig: [29, 62, 14, 10, 6],
  totorospirit: [34, 48, 17, 10, 7],
  sootsprite: [17, 84, 11, 8, 5],
  slime: [55, 39, 20, 13, 8],
  squirturtle: [48, 54, 15, 11, 9],
  foxspirit: [44, 62, 14, 11, 10],
  reindeerdoc: [45, 64, 13, 11, 9],
  mage: [42, 48, 17, 10, 8],
  charger: [65, 58, 18, 16, 10],
  monkeyking: [68, 72, 16, 15, 13],
  leafninja: [58, 76, 15, 14, 12],
  sentinel: [94, 42, 19, 15, 13],
  superqiang: [90, 56, 17, 16, 14],
  charwyvern: [96, 62, 19, 16, 16],
  nofaceghost: [92, 54, 17, 15, 16],
  gengarghost: [86, 68, 17, 16, 17],
  calciferflame: [78, 76, 14, 16, 17],
  wraith: [62, 78, 16, 17, 15],
  saiyangoku: [108, 74, 16, 18, 19],
  ultrahero: [122, 66, 18, 19, 21],
  bullking: [132, 48, 20, 19, 21],
  prism: [84, 46, 18, 14, 18],
  baltanclaw: [136, 70, 18, 19, 24],
  valkyrie: [110, 66, 18, 18, 22],
  psychicmew: [142, 64, 18, 20, 26],
  dragonkoron: [156, 62, 20, 21, 28],
  colossus: [168, 36, 22, 21, 26],
  leviathan: [148, 56, 21, 19, 30],
});

/** 创建确定性 32 位伪随机数生成器闭包。 */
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

/** 从尚未满级的异能池中无放回抽取最多 3 项升级候选。 */
export function makeUpgradeChoices(upgrades, rng) {
  const pool = Object.keys(UPGRADE_CAPS).filter(id => (upgrades[id] || 0) < UPGRADE_CAPS[id]);
  const result = [];
  while (pool.length && result.length < 3) result.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return result;
}

/** 结合英雄底盘、工坊永久强化与局内升级计算当前完整角色属性。 */
export function getPlayerStats(characterId, meta = {}, upgrades = {}) {
  const h = HEROES[characterId] || HEROES.bone;
  const u = id => clamp(Number(upgrades[id]) || 0, 0, UPGRADE_CAPS[id]);
  const m = id => clamp(Number(meta[id]) || 0, 0, 5);
  const pickupBonusMap = { corsair: 22, seraph: 30, sovereign: 55, xiyin: 60, linxue: 65, miaoxing: 75, yaohua: 80 };
  const innateRegenMap = { paladin: .22, sovereign: .45, seraph: .55, xiyin: .58, linxue: .66, miaoxing: .72, yaohua: .85 };
  const pickupBonus = pickupBonusMap[characterId] || 0;
  const innateRegen = innateRegenMap[characterId] || 0;
  return {
    maxHp: h.hp + m('vitality') * 8 + u('vitality') * 22,
    damage: h.damage * (1 + m('damage') * .04 + u('damage') * .20),
    speed: h.speed * (1 + u('speed') * .08),
    interval: h.interval / (1 + m('haste') * .03 + u('haste') * .15),
    pickup: 66 + pickupBonus + m('magnet') * 10 + u('magnet') * 30,
    range: 475 * (1 + u('range') * .12),
    shotSize: 5 * (1 + u('size') * .15),
    crit: Math.min(.92, h.crit + u('crit') * .08),
    xpMultiplier: 1 + m('luck') * .02 + u('luck') * .08,
    regen: innateRegen + u('regen') * .18,
    dashMax: h.dash,
    skillMax: h.skillMax || 11.5,
    skillName: h.skillName || '旋风骨锤',
  };
}

/** 绘制填充椭圆基础图元。 */
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); ctx.fill();
}
/** 绘制指定线宽与颜色的直线图元。 */
function line(ctx, ax, ay, bx, by, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}
/** 绘制填充圆角矩形基础图元。 */
function rounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
/** 绘制多角星形图元（支持描边与内径控制）。 */
function star2D(ctx, x, y, points, outerR, innerR, fill, stroke = '', lineW = 1.2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI * .5;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath?.();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.stroke(); }
}

function creaturePolygon(c, color, points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function creatureArc(c, x, y, rx, ry, start, end, color, width = 1.5) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, start, end);
  c.stroke();
}

// 各物种先以轮廓区分，发射器与蓄力标记保留同一视觉位置。
const STARPORT_CREATURE_DRAWERS = Object.freeze({
  pikamouse(c, tone, charge, wing) {
    ellipse(c, -8, -6 - wing, 9, 4.5, '#98dcc080');
    ellipse(c, 8, -6 - wing, 9, 4.5, '#98dcc080');
    ellipse(c, 0, 0, 8, 13, '#1c3c38');
    ellipse(c, 0, 5, 7, 8, charge);
    line(c, -5, 2, 5, 2, '#376448', 1.2);
    line(c, -5, 7, 5, 7, '#376448', 1.2);
    ellipse(c, 0, -9, 5.2, 4.6, tone);
    ellipse(c, 0, -10, 1.8, 1.8, '#13282e');
  },
  snowking(c, tone, charge, drift) {
    for (const x of [-9, -3, 3, 9]) {
      c.strokeStyle = x % 2 ? '#bafff4' : '#4aa0c5';
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(x, 1);
      c.quadraticCurveTo(x + drift * 1.6, 9, x + drift, 14 - Math.abs(x) * .4);
      c.stroke();
    }
    creaturePolygon(c, '#275683', [-16, 0, -13, -10, -7, -15, 8, -15, 14, -10, 16, 0, 7, 5, -7, 5]);
    creaturePolygon(c, tone, [-14, -2, -11, -10, -6, -14, 7, -14, 12, -9, 14, -2, 4, 1, -4, 1]);
    creaturePolygon(c, charge, [0, -9, 4, -3, 0, 5, -4, -3]);
  },
  tmallcat(c, tone, charge, wing) {
    for (const side of [-1, 1]) {
      creaturePolygon(c, '#3b315d', [side * 3, -6, side * 20, -13 - wing, side * 19, 2, side * 12, 5, side * 9, 13, side * 2, 9]);
      creaturePolygon(c, tone, [side * 5, -5, side * 18, -11 - wing, side * 17, -2, side * 11, 1]);
      ellipse(c, side * 11, -4 - wing * .5, 2.5, 2.2, '#fbdad2');
      ellipse(c, side * 10, 6, 2, 2, '#7d6ea6');
    }
    ellipse(c, 0, 1, 4.2, 10.5, '#1d1d39');
    ellipse(c, 0, -4, 2.8, 3.1, charge);
  },
  jddog(c, tone, charge, trim) {
    creaturePolygon(c, '#2d5472', [-5, 3, -19, 13, -16, 16, -1, 10, 7, 17, 10, 14, 6, 4]);
    creaturePolygon(c, '#1d4267', [-18, 4, 0, -15, 18, 4, 0, 12]);
    creaturePolygon(c, tone, [-15, 3, 0, -15, 15, 3, 0, 8]);
    creaturePolygon(c, '#e1fffb', [-15, 3, 0, -15, 4, -4]);
    creaturePolygon(c, charge, [0, -8, 5, -1, 0, 3, -5, -1]);
    line(c, -3, 11, -6, 16 + trim, '#9feaff', 2);
  },
  strawpirate(c, tone, charge, bob) {
    for (const x of [-10, -4, 4]) line(c, x, 4, x - 4, 12 + bob, '#eea185', 2.8);
    ellipse(c, -4, 2, 11, 8, '#723e56');
    ellipse(c, -5, -3, 10.5, 10.5, tone);
    creatureArc(c, -6, -4, 6, 6, -1, 4.4, '#ffd9b0', 2);
    c.strokeStyle = '#f0c083';
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(4, 3); c.lineTo(7, 0); c.lineTo(9, 7); c.lineTo(12, 1); c.lineTo(15, 5); c.stroke();
    creaturePolygon(c, charge, [12, -1, 15, -9, 20, -9, 18, -4, 23, -6, 24, -2, 19, 6, 12, 6]);
    ellipse(c, 4, -5, 2.4, 2.4, '#ffd8a2');
  },
  ggbondpig(c, tone, charge, drift) {
    ellipse(c, 1, 10, 17, 5.1, '#7a4d8b');
    ellipse(c, 10, 5, 6.5, 8, '#ad76b5');
    line(c, 10, 0, 9, -8 - drift, '#edacd6', 2.1);
    line(c, 14, 1, 17, -7 - drift, '#edacd6', 2.1);
    ellipse(c, 9, -8 - drift, 1.8, 1.8, '#fbd8ec');
    ellipse(c, 17, -7 - drift, 1.8, 1.8, '#fbd8ec');
    creaturePolygon(c, '#623c7d', [-17, 8, -18, -4, -13, -13, -4, -17, 7, -11, 9, 1, 1, 9]);
    creaturePolygon(c, tone, [-17, -4, -13, -13, -4, -17, 1, -9, -1, -1, -13, 2]);
    creaturePolygon(c, charge, [-9, -6, -4, -12, 2, -8, 0, -2, -5, 2]);
    line(c, -9, 4, 0, 4, '#ca6aa4', 1.4);
  },
  totorospirit(c, tone, charge, flap) {
    creaturePolygon(c, '#215d6b', [-22, 2 - flap, -10, -5, 0, -12, 10, -5, 22, 2 - flap, 12, 8, 0, 11, -12, 8]);
    creaturePolygon(c, tone, [-21, 1 - flap, -10, -5, 0, -12, 10, -5, 21, 1 - flap, 9, 5, 0, 3, -9, 5]);
    line(c, -18, 1 - flap, 0, -5, '#c6f4db', 1.2);
    line(c, 18, 1 - flap, 0, -5, '#c6f4db', 1.2);
    c.strokeStyle = '#5ec7ba';
    c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(-2, 15, 7 + flap, 18); c.stroke();
    creaturePolygon(c, charge, [0, -8, 4, -1, 0, 3, -4, -1]);
  },
  sootsprite(c, tone, charge, bounce) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2;
      const x = Math.cos(a) * (8.3 + bounce * .4);
      const y = Math.sin(a) * (8.3 + bounce * .4);
      ellipse(c, x, y, 5.6, 5.6, i % 2 ? '#ffba91' : tone);
      ellipse(c, x * 1.28, y * 1.28, 1.6, 1.6, i % 2 ? '#fff4c6' : '#f5a6c4');
    }
    ellipse(c, 0, 0, 6.5, 6.5, '#d19a65');
    star2D(c, 0, 0, 5, 4.6, 2.6, charge);
  },
  squirturtle(c, tone, charge, fin) {
    creaturePolygon(c, '#2b76a2', [-10, 1, -21, -8 - fin, -20, 10 - fin, -10, 7]);
    ellipse(c, 0, 1, 12.5, 11.5, '#286c98');
    ellipse(c, 0, -2, 11.5, 8.8, tone);
    creatureArc(c, -2, 1, 9, 4.8, .65, 2.5, '#dcfbf9');
    creatureArc(c, -2, -1, 8, 3.1, .5, 2.7, '#aef1ec');
    ellipse(c, 10, 2, 5.2, 5.8, '#b7f6f8');
    ellipse(c, 12, 2, 3, 3.8, charge === tone ? '#153c61' : charge);
    ellipse(c, 5, -6, 1.7, 2, '#132c50');
  },
  foxspirit(c, tone, charge, wing) {
    for (const side of [-1, 1]) {
      c.fillStyle = '#534076';
      c.beginPath();
      c.moveTo(side * 2, 4); c.quadraticCurveTo(side * 7, -12, side * 19, -14 - wing);
      c.quadraticCurveTo(side * 12, -4, side * 16, 1); c.quadraticCurveTo(side * 14, 9, side * 5, 15);
      c.quadraticCurveTo(side * 8, 8, side * 2, 4); c.fill();
      c.strokeStyle = tone; c.lineWidth = 2;
      c.beginPath(); c.moveTo(side * 3, 3); c.quadraticCurveTo(side * 9, -8, side * 17, -12 - wing); c.stroke();
    }
    ellipse(c, 0, 0, 4.5, 8.6, '#312345');
    ellipse(c, 0, -3, 2.7, 3.5, charge);
  },
  reindeerdoc(c, tone, charge, stem) {
    creaturePolygon(c, '#984f60', [-16, 10, -14, -2, -4, -13, 8, 3, 7, 10, -4, 15]);
    creaturePolygon(c, tone, [-15, 6, -14, -2, -4, -13, 3, -6, 2, 3, -5, 7]);
    line(c, -11, -3, -3, -5, '#ffdfbe', 1.5);
    line(c, -13, 1, 0, -2, '#ffdfbe', 1.5);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5;
      ellipse(c, 8 + Math.cos(a) * 5.1, -5 + stem + Math.sin(a) * 5.1, 3.5, 3.5, '#fee4ce');
    }
    ellipse(c, 8, -5 + stem, 3.2, 3.2, charge);
  },
  monkeyking(c, tone, charge, flap) {
    creaturePolygon(c, '#7ed5d197', [-4, -3, -17, -14 - flap, -19, -7 - flap, -10, 3]);
    creaturePolygon(c, '#7ed5d197', [4, -3, 17, -14 - flap, 19, -7 - flap, 10, 3]);
    creaturePolygon(c, charge, [-3, 9, 0, 19, 3, 9]);
    ellipse(c, 0, 3, 9.8, 11.3, '#58403d');
    ellipse(c, 0, 5, 7.6, 6, tone);
    line(c, -8, 3, 8, 3, '#5d473c', 2.3);
    line(c, -7, 8, 7, 8, '#5d473c', 2.3);
    ellipse(c, 0, -7, 7.6, 6.1, '#bd8049');
    ellipse(c, 0, -8, 4.2, 2.7, '#b1fff2');
  },
  leafninja(c, tone, charge, tilt) {
    c.save();
    c.rotate(tilt * .08);
    creaturePolygon(c, '#217884', [-20, 1, 0, -15, 18, -5, 12, 7, 0, 9]);
    creaturePolygon(c, '#d7fff0', [-20, 1, 0, -15, 4, -3, -2, 3]);
    creaturePolygon(c, tone, [0, -15, 18, -5, 12, 7, 4, -3]);
    creaturePolygon(c, charge, [4, -5, 8, 0, 3, 5, -1, 0]);
    c.strokeStyle = '#dbf4a3'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(-3, 12, 4, 17); c.stroke();
    c.restore();
  },
  superqiang(c, tone, charge, jab) {
    for (const side of [-1, 1]) {
      line(c, side * 8, 4, side * 19, 12, '#4c5278', 4);
      line(c, side * 8, 7, side * 14, 16, '#62698b', 3.4);
      const y = -Math.min(2, Math.abs(jab));
      creaturePolygon(c, '#333956', [side * 9, -5, side * 16, -12 + y, side * 23, -10 + y, side * 24, -2, side * 17, 5, side * 10, 4]);
      line(c, side * 14, -5, side * 21, -8 + y, charge, 1.9);
    }
    creaturePolygon(c, '#475487', [-14, 4, -11, -7, -5, -13, 7, -13, 14, -3, 13, 7, 6, 12, -6, 12]);
    creaturePolygon(c, tone, [-11, -5, -5, -13, 7, -13, 11, -7, 6, -1, -4, 2]);
    line(c, -4, -4, 4, -7, '#d8e1fe', 1.5);
    line(c, -7, 7, 7, 7, '#c2ceff', 1.4);
  },
  charwyvern(c, tone, charge, wing) {
    for (const side of [-1, 1]) {
      creaturePolygon(c, '#783952', [side * 5, -3, side * 23, -10 - wing, side * 20, -2 - wing, side * 15, -1, side * 12, 6, side * 7, 4]);
      line(c, side * 5, -2, side * 22, -9 - wing, tone, 2);
      line(c, side * 7, 2, side * 15, -2, '#f6b691', 1.4);
    }
    ellipse(c, 0, -2, 6.8, 7.8, '#54334b');
    ellipse(c, 0, 5, 6.2, 7.4, '#b4575c');
    ellipse(c, 0, 5, 3.4, 5.1, charge);
    ellipse(c, 0, -6, 2.4, 1.8, '#ffdfa4');
  },
  nofaceghost(c, tone, charge, wave) {
    for (const x of [-10, -4, 4, 10]) {
      c.fillStyle = x < 0 ? '#7773c383' : '#ac98e085';
      c.beginPath();
      c.moveTo(x - 3, -1); c.quadraticCurveTo(x + wave, 8, x + wave * 1.6 + 1, 18 - Math.abs(x) * .4);
      c.quadraticCurveTo(x + wave - 4, 12, x + 3, -1); c.fill();
    }
    ellipse(c, 0, -4, 16, 8.5, '#45476e');
    creatureArc(c, 0, -3, 15.2, 7.2, Math.PI, TAU, tone, 2.1);
    creatureArc(c, 0, -4, 13, 4.6, 0, Math.PI, '#ccd0fa', 1.4);
    creaturePolygon(c, charge, [-4, -3, 0, -8, 4, -3, 0, 2]);
  },
  gengarghost(c, tone, charge, curl) {
    ellipse(c, 0, 9, 13.5, 6.6, '#423768');
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7;
      const x = Math.cos(a), y = Math.sin(a);
      c.strokeStyle = i % 2 ? tone : '#7974ba';
      c.lineWidth = 3.1;
      c.beginPath(); c.moveTo(x * 6, -5 + y * 4);
      c.quadraticCurveTo(x * 12 - y * curl, -6 + y * 9, x * 15 - y * 3, -7 + y * 9); c.stroke();
      ellipse(c, x * 15 - y * 3, -7 + y * 9, 2, 2, '#eecffb');
    }
    ellipse(c, 0, -4, 6.8, 4.6, '#21213c');
    ellipse(c, 0, -4, 2.8, 2.2, charge);
  },
  calciferflame(c, tone, charge, drift) {
    ellipse(c, 0, 10, 17, 4.7, '#a26555');
    ellipse(c, -11, 7, 5.6, 6, '#875454');
    line(c, -13, 3, -15, -5 + drift, '#ffc290', 2.1);
    ellipse(c, -15, -5 + drift, 1.9, 1.9, '#fbe1ad');
    ellipse(c, 3, -2, 13.1, 12.8, '#844f4b');
    creatureArc(c, 2, -3, 11, 10, 1.8, 6.6, tone, 3);
    ellipse(c, 3, -3, 7.1, 6.8, '#292b50');
    ellipse(c, 3, -3, 4.4, 4.4, '#7adeff');
    ellipse(c, 3, -3, 2.3, 2.6, charge === tone ? '#c8fcff' : charge);
    line(c, 12, 3, 15, 5, '#ffd3ad', 1.8);
  },
  saiyangoku(c, tone, charge, turn) {
    ellipse(c, 0, 6, 18, 7.6, '#8e6140');
    ellipse(c, 0, 1, 18, 8.7, tone);
    ellipse(c, 0, 1, 14.2, 6.6, '#50364c');
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + turn * .09;
      const x = Math.cos(a), y = Math.sin(a);
      line(c, x * 13, 1 + y * 5.7, x * 17, 1 + y * 8.3, '#fff0bb', 1.4);
    }
    creaturePolygon(c, charge, [0, -17, 6, 2, -6, 4]);
    creaturePolygon(c, '#b37a48', [0, -17, 1, 0, -6, 4]);
  },
  ultrahero(c, tone, charge, drift) {
    creaturePolygon(c, '#536c9b', [-15, 8, -9, 13, 12, 13, 17, 7, 11, 1, -9, 2]);
    line(c, -11, 7, 12, 7, '#b6d7ff', 2);
    for (const side of [-1, 1]) {
      const x = side * 8, y = side * 2 + drift * .45;
      creaturePolygon(c, '#6284b3', [x - 5, 6, x - 5, -10 + y, x, -17 + y, x + 6, -9 + y, x + 6, 6, x, 9]);
      creaturePolygon(c, tone, [x - 5, -10 + y, x, -17 + y, x + 6, -9 + y, x, -7 + y]);
      creaturePolygon(c, charge, [x - 2, -7 + y, x + 1, -5 + y, x + 1, 3, x - 2, 1]);
    }
  },
  bullking(c, tone, charge, swim) {
    creaturePolygon(c, '#28716c', [-13, 2, -21, -4 + swim, -25, 2 + swim, -20, 7 + swim, -25, 10 + swim, -19, 11 + swim, -11, 6]);
    ellipse(c, 0, 2, 15.5, 11.5, '#2b665e');
    ellipse(c, 1, 0, 14, 9.7, tone);
    ellipse(c, 1, -6, 6.4, 4.6, '#98edcf');
    ellipse(c, 1, -7, 4.3, 2.6, charge === tone ? '#286663' : charge);
    creaturePolygon(c, '#358b84', [2, 4, -4, 14, 6, 11, 10, 6]);
    ellipse(c, 10, 0, 1.6, 1.7, '#213b4b');
    creatureArc(c, 7, 1, 6.7, 5.8, .25, 1.3, '#c7fff0');
  },
  baltanclaw(c, tone, charge, tremor) {
    for (const side of [-1, 1]) {
      line(c, side * 7, 8, side * 17, 13, '#456fa2', 3.3);
      line(c, side * 7, 2, side * 18, 6, '#739cca', 3);
      creaturePolygon(c, '#abcfff', [side * 10, -2, side * 15, -11 - tremor, side * 23, -13 - tremor, side * 19, -7, side * 25, -7, side * 23, 2, side * 16, 5]);
      line(c, side * 15, 0, side * 21, -3, charge, 1.9);
    }
    creaturePolygon(c, '#335c8b', [-14, 4, -11, -5, -4, -10, 8, -10, 14, -3, 13, 6, 0, 11]);
    creaturePolygon(c, tone, [-11, -5, -4, -10, 8, -10, 12, -5, 4, 1, -4, 3]);
    line(c, -8, -2, -2, 1, '#d3ecff', 1.4);
    line(c, 3, 1, 10, -3, '#d3ecff', 1.4);
  },
  psychicmew(c, tone, charge, wing) {
    for (const side of [-1, 1]) {
      creaturePolygon(c, '#524877', [side * 1, -3, side * 6, -12, side * 17, -12 - wing, side * 15, -5, side * 6, 0]);
      creaturePolygon(c, tone, [side * 4, -4, side * 7, -10, side * 17, -12 - wing, side * 12, -6]);
      creaturePolygon(c, '#8072b0', [side * 2, 1, side * 15, 1, side * 13, 9, side * 4, 14]);
      creaturePolygon(c, '#e6ecff', [side * 6, 3, side * 14, 2, side * 11, 8, side * 5, 10]);
    }
    ellipse(c, 0, 0, 3.9, 9.2, '#352d5c');
    creaturePolygon(c, charge, [0, -5, 3, 0, 0, 5, -3, 0]);
  },
  dragonkoron(c, tone, charge, coil) {
    for (let i = 0; i < 6; i++) {
      const a = i * .76 + .2 + coil * .17;
      const x = Math.cos(a) * (17 - .85 * i);
      const y = Math.sin(a) * 10 + 4;
      ellipse(c, x, y, 3.3 + i * .48, 2.7 + i * .29, i % 2 ? '#438b85' : tone);
      ellipse(c, x, y, 1.2 + i * .12, 1.1, '#d2ffe4');
    }
    creaturePolygon(c, '#26756c', [-14, -2, -14, -9, -5, -14, 5, -10, 8, -4, 2, 1, -7, 1]);
    creaturePolygon(c, tone, [-14, -9, -5, -14, 5, -10, 4, -6, -6, -4]);
    line(c, -9, -9, -2, -11, charge, 2.4);
    ellipse(c, -10, -6, 1.4, 1.4, '#e0fff0');
  },
});

const STARPORT_CREATURES = new Map(ENEMIES
  .filter(enemy => Object.hasOwn(STARPORT_CREATURE_DRAWERS, enemy.id))
  .map(enemy => [enemy.id, { ...enemy, draw: STARPORT_CREATURE_DRAWERS[enemy.id] }]));
const STARPORT_RUSHERS = new Set(['jddog', 'monkeyking', 'superqiang']);
const ENEMY_ELEMENT_HIT_LABELS = Object.freeze({
  thunder: ['ϟ 雷电感电!', '#ffd93b'],
  water: ['◈ 潮汐水系!', '#38bdf8'],
  frost: ['❖ 寒霜冻伤!', '#9eefff'],
  flame: ['✹ 烈焰灼烧!', '#ff884d'],
  ki_beam: ['◎ 气功冲击!', '#7dd3fc'],
  wind_nature: ['≋ 森灵旋风!', '#6ee7b7'],
  psychic_shadow: ['◉ 超能侵蚀!', '#e0aaff'],
});

const SKY_CLOUDS = Object.freeze([
  // 坐标和半径使用低分辨率画布的比例，亮部沿左下至右上的弯带分布。
  [.13, .53, .44, .28, -.33, '#294e8d', .52],
  [.50, .37, .48, .23, -.28, '#1d5993', .73],
  [.87, .21, .36, .29, -.51, '#4c418b', .63],
  [.18, .59, .24, .11, -.42, '#5061a3', .51],
  [.34, .48, .23, .12, -.38, '#448ca3', .55],
  [.47, .36, .21, .08, -.28, '#73adc9', .48],
  [.65, .31, .21, .11, -.56, '#5a99c3', .54],
  [.79, .25, .22, .13, -.35, '#8a71cb', .49],
  [.96, .13, .21, .098, -.39, '#7793d4', .42],
  [.28, .76, .31, .17, .16, '#223d73', .43],
  [.88, .62, .36, .22, -.15, '#433774', .48],
]);

function skyHash(x, y, salt) {
  const value = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ salt;
  return (Math.imul(value ^ (value >>> 13), 1274126177) ^ (value >>> 16)) >>> 0;
}

/** 低清缓存只记录雾带，星点仍以屏幕分辨率绘制，缩放时无需重采样整帧。 */
function buildSkyCloudLayer(ownerDocument) {
  const layer = ownerDocument?.createElement?.('canvas');
  const c = layer?.getContext('2d');
  if (!c) return null;
  const w = 480, h = 300;
  layer.width = w;
  layer.height = h;
  function cloud(x, y, rx, ry, tilt, color, opacity) {
    c.save();
    c.translate(x * w, y * h);
    c.rotate(tilt);
    c.scale(rx * w, ry * h);
    c.globalAlpha = opacity;
    const glow = c.createRadialGradient(-.13, -.10, 0, 0, 0, 1);
    glow.addColorStop(0, color);
    glow.addColorStop(.54, color + '70');
    glow.addColorStop(1, color + '00');
    c.fillStyle = glow;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  for (const args of SKY_CLOUDS) cloud(...args);
  // 打散连续雾带的轮廓，并留出暗缝，背景纹理不会像等距散落的圆盘。
  const tints = ['#15335e', '#4b518e', '#55a3be', '#8373be', '#0c203b'];
  for (let i = 0; i < 48; i++) {
    const seed = skyHash(i, 17, 0x15789a);
    const x = i / 47;
    const scatter = ((seed >>> 8) % 120 - 60) * .0019;
    const y = .62 - x * .47 + Math.sin(x * 7.6) * .045 + scatter;
    cloud(x, y, .038 + (seed % 45) * .0018, .02 + ((seed >>> 16) % 35) * .0014, -.37, tints[seed % 5], .18 + ((seed >>> 21) % 9) * .045);
  }
  return layer;
}

const SKY_STAR_LAYERS = Object.freeze([
  { cell: 78, parallax: .12, salt: 0x193b52, star: .55, tint: ['#b8d3f481', '#a4c7ef6b', '#e0dbf279', '#9dc0e779'] },
  { cell: 138, parallax: .34, salt: 0x751e48, star: .85, tint: ['#d8efffc7', '#a5c6f9ac', '#e5dcffba', '#f4dfcad1'] },
]);

function drawSkyStars(c, w, h, camera, reducedMotion) {
  const densityScale = Math.max(1, Math.sqrt(w * h / 1000000));
  for (const layer of SKY_STAR_LAYERS) {
    const size = layer.cell * densityScale;
    const sx = reducedMotion ? 0 : camera.x * layer.parallax;
    const sy = reducedMotion ? 0 : camera.y * layer.parallax;
    const col = Math.floor(sx / size), row = Math.floor(sy / size);
    const endCol = Math.floor((sx + w) / size), endRow = Math.floor((sy + h) / size);
    for (let ix = col; ix <= endCol; ix++) {
      for (let iy = row; iy <= endRow; iy++) {
        const hash = skyHash(ix, iy, layer.salt);
        const x = ix * size + (hash & 255) * size / 256 - sx;
        const y = iy * size + ((hash >>> 8) & 255) * size / 256 - sy;
        if (x < 0 || x > w || y < 0 || y > h) continue;
        const r = layer.star + ((hash >>> 16) & 3) * .16;
        ellipse(c, x, y, r, r, layer.tint[(hash >>> 23) & 3]);
        if (layer.parallax > .3 && ((hash >>> 19) & 15) === 0) {
          c.fillStyle = '#bfd7fd51';
          c.fillRect(x - 3, y - .4, 6, .8);
          c.fillRect(x - .4, y - 2.8, .8, 5.6);
        }
      }
    }
  }
}

const HERO_AVATAR_COLORS = Object.freeze({
  bone: ['#aa3954', '#532b4a', '#52b2ff', '#f4c47c'],
  witch: ['#594179', '#321f4f', '#38d8ba', '#d0a8ee'],
  rogue: ['#3e5271', '#242b50', '#79e5ef', '#82c7d4'],
  paladin: ['#527d9c', '#2a4964', '#4aa8ff', '#f5d492'],
  corsair: ['#9a3452', '#4b2d49', '#ff6452', '#f0b388'],
  archon: ['#523e78', '#2d264f', '#ffcf6e', '#abaceb'],
  seraph: ['#b96b67', '#713d58', '#74f2d8', '#ffe0a5'],
  sovereign: ['#2f4774', '#222b52', '#ffc55d', '#f3be70'],
  xiyin: ['#2e61a3', '#223a71', '#2b9aff', '#a2d7f9'],
  linxue: ['#459779', '#2a635b', '#2fd698', '#c6eee2'],
  miaoxing: ['#7751a4', '#3c306d', '#ff5d9e', '#e7b2e9'],
  yaohua: ['#8f3152', '#521f42', '#ee8822', '#ffc781'],
});

/** 同一造型用于实战、图鉴与 HUD，末尾的姿态参数只驱动实战的朝向和步态。 */
export function drawSkull(ctx, x, y, size, color = COLORS.bone, variant = 'bone', time = 0, heroLevel = 1, pose = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 64, size / 64);
  ctx.lineJoin = 'round';
  const breathe = Math.sin(time * 3.2);
  const bob = breathe * 1.9;
  const step = pose?.walking && time > 0 ? Math.sin(time * 10) * 3.1 : 0;
  const blink = time > 0 && Math.sin(time * 1.85 + .7) > .965;
  const faceCol = variant === 'xiyin' || variant === 'linxue' || variant === 'miaoxing' || variant === 'yaohua' ? '#fff4eb' : '#fffaf0';
  const [cloakCol, bootCol, irisCol, trim] = HERO_AVATAR_COLORS[variant] || HERO_AVATAR_COLORS.bone;
  const accent = color === COLORS.bone ? getHeroArsenalProfile(variant).accentColor : color;
  ellipse(ctx, 0, 30.5, 24, 6.8, '#070d22a8');
  creatureArc(ctx, 0, 30, 23, 5.4, .10, Math.PI - .10, '#c5e4ef55', 1.8);
  ctx.translate(0, bob);
  ctx.scale((pose?.facing === -1 ? -1 : 1) * (1 - breathe * .022), 1 + breathe * .028);

  if (heroLevel >= 20) {
    const seraphFlap = Math.sin(time * 4.4) * 3.2;
    ctx.fillStyle = '#fff4c8d9';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 12, -8);
      ctx.quadraticCurveTo(sx * 36, -28 + seraphFlap, sx * 42, -12 + seraphFlap);
      ctx.quadraticCurveTo(sx * 28, -2, sx * 12, -2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx * 11, 2);
      ctx.quadraticCurveTo(sx * 32, 14 - seraphFlap, sx * 36, 24 - seraphFlap);
      ctx.quadraticCurveTo(sx * 22, 16, sx * 10, 6);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#7ee8ffcc'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, -6, 38, 16, time * .9, 0, TAU); ctx.stroke();
  }
  if (heroLevel >= 10) {
    ctx.strokeStyle = heroLevel >= 15 ? '#ffe680cc' : '#8cecffaa';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -6, 33, 0, TAU); ctx.stroke();
  }
  if (heroLevel >= 5) {
    const crownStars = heroLevel >= 20 ? 6 : heroLevel >= 15 ? 4 : 2;
    for (let si = 0; si < crownStars; si++) {
      const sa = time * 2.1 + (si / crownStars) * TAU;
      star2D(ctx, Math.cos(sa) * 28, -22 + Math.sin(sa) * 7, 4, 3.8, 1.6, '#ffe885');
    }
  }

  const ribSway = Math.sin(time * 4.8) * 2.5 + step * .42;
  // 四位高阶神姬的后披长发与特征尾饰
  if (variant === 'xiyin') {
    ellipse(ctx, -4, 4, 26, 24, '#2466d8');
    ctx.fillStyle = '#253d80';
    ctx.beginPath(); ctx.moveTo(12, 22); ctx.quadraticCurveTo(32, 24, 31, 6 + ribSway * .5); ctx.lineTo(39, 1); ctx.lineTo(29, 4); ctx.lineTo(23, -1); ctx.quadraticCurveTo(25, 16, 10, 18); ctx.closePath(); ctx.fill();
  } else if (variant === 'linxue') {
    ellipse(ctx, 0, 4, 26, 25, '#dce8ef');
    ellipse(ctx, -20, 18, 7, 10, '#86e8c8'); ellipse(ctx, 20, 18, 7, 10, '#86e8c8');
  } else if (variant === 'miaoxing') {
    ellipse(ctx, 0, 5, 28, 25, '#8c66f6');
    ellipse(ctx, -21, 16, 8, 11, '#ea82f2'); ellipse(ctx, 21, 16, 8, 11, '#ea82f2');
    ctx.strokeStyle = '#a675f8'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, 23); ctx.quadraticCurveTo(-30, 30, -24, 36); ctx.stroke();
  } else if (variant === 'yaohua') {
    ellipse(ctx, 0, 6, 30, 27, '#e86820');
    ellipse(ctx, -23, 15, 9, 13, '#f68a32'); ellipse(ctx, 23, 15, 9, 13, '#f68a32');
  }

  line(ctx, -12, 12, -23 + ribSway * .5, 25, '#fff5e4', 4.2);
  line(ctx, 12, 12, 23 + ribSway * .5, 25, '#fff5e4', 4.2);
  if (variant === 'seraph') {
    const flap = Math.sin(time * 5.2) * 3.5;
    for (const side of [-1, 1]) {
      for (let wi = 0; wi < 3; wi++) {
        ctx.fillStyle = wi === 0 ? '#fff6d8' : wi === 1 ? '#efc688' : '#bf7477';
        ctx.beginPath();
        ctx.moveTo(side * 12, 4 + wi * 5);
        ctx.quadraticCurveTo(side * (33 + wi * 3), -12 + wi * 7 - flap, side * (29 - wi * 2), 9 + wi * 6);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (variant === 'sovereign') {
    ctx.save();
    ctx.rotate(-.35 + Math.sin(time * 1.2) * .14);
    creatureArc(ctx, 0, -3, 37, 15, .25, 2.65, '#e6ae68', 2.6);
    creatureArc(ctx, 0, -3, 37, 15, 3.4, 5.98, '#86d8ed', 2.6);
    for (const xArc of [-33, 33]) creaturePolygon(ctx, '#fff0c1', [xArc, -9, xArc + 4, -4, xArc, 1, xArc - 4, -4]);
    ctx.restore();
  } else if (variant === 'archon') {
    creatureArc(ctx, 0, -4, 28, 28, 3.4, 6.02, '#879bd5', 1.7);
    for (let di = 0; di < 6; di++) {
      const a = Math.PI + di * Math.PI / 5 + Math.sin(time * 2) * .08;
      const xArc = Math.cos(a) * 30, yArc = -4 + Math.sin(a) * 30;
      line(ctx, xArc, yArc - 3, xArc, yArc + 4, '#8cecff', 2.4);
    }
  }
  ellipse(ctx, -9.5, 28.5 - step, 6.6, 4.4, bootCol);
  ellipse(ctx, 9.5, 28.5 + step, 6.6, 4.4, bootCol);
  line(ctx, -14, 30 - step, -7.5, 30 - step, trim, 1.4);
  line(ctx, 7, 30 + step, 13, 30 + step, trim, 1.4);
  ctx.fillStyle = cloakCol; ctx.strokeStyle = '#182139'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-17, 6); ctx.quadraticCurveTo(-25, 18, -22, 27); ctx.quadraticCurveTo(0, 32, 22, 27); ctx.quadraticCurveTo(25, 18, 17, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  creaturePolygon(ctx, bootCol, [-17, 7, -9, 9, -6, 28, -20, 26, -23, 18]);
  if (variant === 'xiyin') {
    ellipse(ctx, 1, 19, 11.5, 8.5, '#d9f3ff');
    creatureArc(ctx, 1, 20, 8, 3.9, .2, 2.8, '#388dc5', 1.8);
    creaturePolygon(ctx, '#72c8eb', [-4, 16, 1, 14, 6, 16, 1, 20]);
  } else if (variant === 'linxue') {
    rounded(ctx, -18, 18, 36, 10, 3, '#1f6448');
    ellipse(ctx, 0, 13, 9, 6.5, '#ffffff');
    star2D(ctx, 0, 9.5, 4, 4.6, 2.0, '#d62839');
  } else if (variant === 'miaoxing') {
    ctx.fillStyle = '#c81e3c';
    ctx.beginPath(); ctx.moveTo(-17, 6); ctx.quadraticCurveTo(0, 18, 17, 6); ctx.lineTo(13, 15); ctx.lineTo(-13, 15); ctx.closePath(); ctx.fill();
    star2D(ctx, 0, 11, 4, 4.6, 2.0, '#ffe268');
  } else if (variant === 'yaohua') {
    creaturePolygon(ctx, '#ae564b', [0, 16, 16, 18, 18, 25, 8, 28, -4, 27]);
    line(ctx, -13, 16, 15, 16, '#f1ba79', 1.7);
    star2D(ctx, 0, 24, 8, 5.2, 2.4, '#ff9f1c', '#ffe278', .8);
  }
  ctx.strokeStyle = trim; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.moveTo(-20, 26); ctx.quadraticCurveTo(0, 30, 20, 26); ctx.stroke();
  ellipse(ctx, 0, 10, 14.3, 4.0, '#fff3deb9');
  creaturePolygon(ctx, accent, [0, 10, 4, 14, 0, 18, -4, 14]);
  ellipse(ctx, -19.5, 17, 4.3, 4.3, faceCol); ellipse(ctx, 19.5, 17, 4.3, 4.3, faceCol);

  if (variant === 'witch') {
    line(ctx, 20, 19, 29, 2, '#b994bb', 3.3);
    creaturePolygon(ctx, '#93ebe4', [26, -1, 30, -9, 35, -2, 29, 7]);
    line(ctx, 29, -1, 31, -5, '#f1fffa', 1.7);
  } else if (variant === 'rogue') {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#a3eef0';
      ctx.beginPath();
      ctx.moveTo(side * 19, 17);
      ctx.quadraticCurveTo(side * 29, 12, side * 30, 1);
      ctx.quadraticCurveTo(side * 37, 12, side * 26, 19);
      ctx.closePath(); ctx.fill();
      line(ctx, side * 19, 17, side * 25, 19, '#eead88', 2.8);
    }
  } else if (variant === 'paladin') {
    creaturePolygon(ctx, '#f9d18b', [-33, 5, -18, 5, -17, 16, -24, 24, -31, 19]);
    creaturePolygon(ctx, '#426d94', [-30, 8, -20, 8, -20, 16, -24, 20, -28, 16]);
    line(ctx, -25, 9, -25, 17, '#eff6dc', 1.8);
    line(ctx, 20, 18, 28, 0, '#d99b38', 3.2);
    rounded(ctx, 21, -7, 15, 8, 2, '#ffdfa1');
    line(ctx, 26, -6, 26, 0, '#fff9dc', 1.6);
  } else if (variant === 'corsair') {
    for (const side of [-1, 1]) {
      line(ctx, side * 18, 16, side * 32, 9, '#37273f', 6.4);
      line(ctx, side * 23, 12, side * 30, 9, '#eaa472', 2.8);
      ellipse(ctx, side * 32, 9, 2.6, 3.2, '#ffc78d');
    }
  } else if (variant === 'archon') {
    line(ctx, 20, 19, 30, -7, '#ffc889', 3.0);
    creaturePolygon(ctx, '#9be9f5', [30, -17, 35, -5, 27, 0, 25, -5]);
    line(ctx, 26, -6, 34, -6, '#e6fbff', 1.4);
  } else if (variant === 'seraph') {
    line(ctx, 20, 18, 26, 8, '#ffd098', 3.4);
    creaturePolygon(ctx, '#fff6d8', [23, 10, 25, 0, 38, -12, 34, 0, 28, 9]);
    line(ctx, 25, 6, 34, -6, '#e49088', 1.5);
  } else if (variant === 'sovereign') {
    line(ctx, 20, 19, 29, 1, '#c19a69', 3.4);
    creatureArc(ctx, 30, -4, 6.8, 6.8, 0, TAU, '#e9ba75', 2);
    creaturePolygon(ctx, '#aef8ef', [30, -8, 34, -4, 30, 1, 26, -4]);
  } else if (variant === 'xiyin') {
    line(ctx, 20, 18, 27, 3, '#d0ecff', 2.8);
    creaturePolygon(ctx, '#80cbe9', [23, 2, 25, -5, 31, -7, 35, -2, 35, 5, 29, 8]);
    creatureArc(ctx, 29, 1, 4.5, 4.3, .24, 2.8, '#f3ffff', 1.4);
  } else if (variant === 'linxue') {
    creatureArc(ctx, 21, 12, 11.9, 12.5, -1.12, 1.12, '#b7f5e7', 2.8);
    line(ctx, 26, .6, 26, 23.4, '#d6f6f0', 1.4);
    creaturePolygon(ctx, '#ecffef', [34, 11, 29, 8, 30, 11, 29, 14]);
  } else if (variant === 'miaoxing') {
    ellipse(ctx, 28, 7 + ribSway * .35, 7, 7, '#8a77c7');
    creatureArc(ctx, 28, 7 + ribSway * .35, 10, 4.8, -.1, 2.95, '#f5c2e9', 1.6);
    star2D(ctx, 28, 7 + ribSway * .35, 4, 5.5, 2.1, '#fff2b9');
  } else if (variant === 'yaohua') {
    line(ctx, 20, 18, 28, 0, '#e6ab76', 3.1);
    star2D(ctx, 28, -4, 8, 8, 5.2, '#ed9d60', '#f7d394', 1.2);
    ellipse(ctx, 28, -4, 3.1, 3.1, '#7d3650');
  } else {
    line(ctx, 20, 18, 28, 1, '#f6ddba', 3.2);
    creaturePolygon(ctx, '#d6966d', [19, -4, 24, -11, 33, -8, 36, -1, 30, 5, 22, 2]);
    creaturePolygon(ctx, '#ffde9a', [19, -4, 24, -11, 33, -8, 28, -2]);
    ellipse(ctx, 29, -2, 3, 2.9, '#fff3ce');
  }

  if (variant === 'bone') {
    const earShift = Math.sin(time * 4.2) * 1.1;
    ellipse(ctx, -17, -22 + earShift, 7.4, 7.4, faceCol); ellipse(ctx, -17, -22 + earShift, 4.1, 4.1, '#ffadc2');
    ellipse(ctx, 17, -22 - earShift, 7.4, 7.4, faceCol); ellipse(ctx, 17, -22 - earShift, 4.1, 4.1, '#ffadc2');
  } else if (variant === 'rogue') {
    const earTip = Math.sin(time * 4.5) * 2.0;
    line(ctx, -16, 10, -29, 22 + ribSway * .4, '#83cdd4', 5.5);
    ctx.fillStyle = '#45647e'; ctx.beginPath();
    ctx.moveTo(-16, -20); ctx.lineTo(-11 + earTip, -43); ctx.lineTo(-3, -23);
    ctx.moveTo(16, -20); ctx.lineTo(11 + earTip, -43); ctx.lineTo(3, -23); ctx.fill();
    ctx.fillStyle = '#b2e8ec'; ctx.beginPath();
    ctx.moveTo(-13.5, -22); ctx.lineTo(-11 + earTip, -37); ctx.lineTo(-6.5, -24);
    ctx.moveTo(13.5, -22); ctx.lineTo(11 + earTip, -37); ctx.lineTo(6.5, -24); ctx.fill();
    ellipse(ctx, 0, -8, 25.5, 22.5, '#45647e');
  } else if (variant === 'witch') {
    ellipse(ctx, -19.5, -2, 4.8, 8.8, '#ffd6ea'); ellipse(ctx, 19.5, -2, 4.8, 8.8, '#ffd6ea');
  } else if (variant === 'xiyin') {
    ctx.fillStyle = '#253d80';
    ctx.beginPath(); ctx.moveTo(-20, -11); ctx.lineTo(-32, -5); ctx.lineTo(-21, -2); ctx.moveTo(20, -11); ctx.lineTo(32, -5); ctx.lineTo(21, -2); ctx.fill();
  } else if (variant === 'miaoxing') {
    ellipse(ctx, -21, -14, 6.5, 6.5, '#8c66f6'); ellipse(ctx, 21, -14, 6.5, 6.5, '#8c66f6');
    ctx.fillStyle = '#8c66f6'; ctx.beginPath();
    ctx.moveTo(-18, -19); ctx.lineTo(-13, -38); ctx.lineTo(-3, -22);
    ctx.moveTo(18, -19); ctx.lineTo(13, -38); ctx.lineTo(3, -22); ctx.fill();
    ctx.fillStyle = '#ffd9ec'; ctx.beginPath();
    ctx.moveTo(-15, -21); ctx.lineTo(-12.5, -33); ctx.lineTo(-6, -23);
    ctx.moveTo(15, -21); ctx.lineTo(12.5, -33); ctx.lineTo(6, -23); ctx.fill();
  }

  ctx.strokeStyle = '#5e4254'; ctx.lineWidth = 2.6;
  ellipse(ctx, 0, -6.5, 22.5, 19.8, faceCol);
  ctx.beginPath(); ctx.ellipse(0, -6.5, 22.5, 19.8, 0, 0, TAU); ctx.stroke();

  // 发际轮廓与冠饰共用脸部锚点，保留窄屏缩放下的辨识度。
  if (variant === 'xiyin' || variant === 'linxue' || variant === 'miaoxing' || variant === 'yaohua') {
    const bangCol = variant === 'xiyin' ? '#266ce0' : variant === 'linxue' ? '#e8f1f6' : variant === 'miaoxing' ? '#926ef8' : '#eb7024';
    ctx.fillStyle = bangCol;
    ctx.beginPath();
    ctx.moveTo(-22, -12); ctx.quadraticCurveTo(-12, -29, 0, -27); ctx.quadraticCurveTo(12, -29, 22, -12);
    ctx.lineTo(14, -17); ctx.lineTo(6, -11); ctx.lineTo(0, -18); ctx.lineTo(-6, -11); ctx.lineTo(-14, -17); ctx.closePath(); ctx.fill();
  }

  for (const sx of [-8.8, 8.8]) {
    ellipse(ctx, sx * 1.65, 0.8, 5.4, 3.1, '#ff85a2c4');
    if (blink) {
      ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(sx, -5.0, 4.8, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      const eyeIris = variant === 'miaoxing' ? (sx < 0 ? '#ff589e' : '#ffae2b') : irisCol;
      ellipse(ctx, sx, -5.5, 6.1, 6.9, '#2b2038');
      ellipse(ctx, sx + .3, -4.4, 4.5, 4.9, eyeIris);
      ellipse(ctx, sx - 1.6, -8.3, 2.2, 2.2, '#ffffff');
      ellipse(ctx, sx + 1.8, -2.5, 1.15, 1.15, '#ffffff');
      star2D(ctx, sx + .6, -5.2, 4, 1.7, .65, '#fffdf2');
    }
  }
  ctx.strokeStyle = '#b85c6e'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-2.2, 1.5, 2.2, 0.15, Math.PI - 0.15); ctx.arc(2.2, 1.5, 2.2, 0.15, Math.PI - 0.15); ctx.stroke();

  if (variant === 'witch') {
    ellipse(ctx, 0, -22, 29.5, 5.7, '#aa80bc');
    creaturePolygon(ctx, '#694789', [-20, -22, -7, -42, 8, -40, 19, -21]);
    creaturePolygon(ctx, '#926eaa', [-20, -22, -7, -42, 0, -31, -5, -24]);
    line(ctx, -16, -23, 16, -23, '#e6add4', 3.4);
    creaturePolygon(ctx, '#a9f0e2', [2, -31, 8, -26, 2, -21, -4, -26]);
  } else if (variant === 'paladin') {
    ctx.fillStyle = '#ffe082'; ctx.strokeStyle = '#b88228'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-10, -36); ctx.lineTo(0, -40); ctx.lineTo(10, -36); ctx.lineTo(14, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    creaturePolygon(ctx, '#c9877d', [-6, -38, 0, -45, 7, -42, 5, -37]);
    line(ctx, -9, -26, 9, -26, '#4c7895', 2.9);
  } else if (variant === 'corsair') {
    ctx.fillStyle = '#381e38'; ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-28, -22); ctx.quadraticCurveTo(0, -44, 28, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    creaturePolygon(ctx, '#f9ce9e', [-6, -29, 0, -34, 6, -29, 0, -26]);
  } else if (variant === 'archon') {
    creaturePolygon(ctx, '#97a7d2', [-19, -26, -23, -38, -11, -31, 0, -39, 11, -31, 23, -38, 19, -25, 0, -22]);
    creaturePolygon(ctx, '#f3c77e', [0, -38, 6, -31, 0, -24, -6, -31]);
  } else if (variant === 'seraph') {
    creatureArc(ctx, 0, -33, 17, 6.5, 0, TAU, '#fff1b9', 2.6);
    creaturePolygon(ctx, '#f9c99b', [0, -38, 4, -29, 0, -25, -4, -29]);
  } else if (variant === 'sovereign') {
    creaturePolygon(ctx, '#edba74', [-17, -25, -14, -36, -7, -32, 0, -43, 7, -32, 14, -36, 17, -25]);
    creaturePolygon(ctx, '#84d7eb', [0, -39, 5, -31, 0, -27, -5, -31]);
  } else if (variant === 'xiyin') {
    ctx.strokeStyle = '#266ce0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-7, -36, 9, Math.PI * .75, TAU); ctx.stroke();
    ctx.fillStyle = '#1f3678'; ctx.beginPath(); ctx.moveTo(-19, -23); ctx.quadraticCurveTo(3, -43, 25, -18); ctx.closePath(); ctx.fill();
    line(ctx, -18, -23, 18, -23, '#ffffff', 5.4);
    ellipse(ctx, 25, -17, 4.6, 4.6, '#ffffff');
    creatureArc(ctx, 0, -29, 7.6, 3.4, .32, 2.92, '#71d4e8', 1.8);
    ellipse(ctx, 0, -29, 2, 2, '#e3fcff');
  } else if (variant === 'linxue') {
    ctx.fillStyle = '#7ad4b8'; ctx.beginPath(); ctx.moveTo(-16, -24); ctx.quadraticCurveTo(-2, -40, 14, -24); ctx.closePath(); ctx.fill();
    line(ctx, -15, -24, 15, -24, '#ffffff', 4.6);
    ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-11, -24); ctx.lineTo(-18, -39); ctx.moveTo(-15, -33); ctx.lineTo(-10, -37); ctx.moveTo(11, -24); ctx.lineTo(18, -39); ctx.moveTo(15, -33); ctx.lineTo(10, -37); ctx.stroke();
  } else if (variant === 'miaoxing') {
    ctx.fillStyle = '#c81e3c'; ctx.beginPath(); ctx.moveTo(-18, -28); ctx.lineTo(-8, -42); ctx.lineTo(-2, -28); ctx.closePath(); ctx.fill();
    ellipse(ctx, -19, -29, 3.4, 3.4, '#ffffff');
    star2D(ctx, 13, -24, 4, 6.8, 2.6, '#76e8ff', '#ffe268', 1.1);
  } else if (variant === 'yaohua') {
    star2D(ctx, 14, -23, 10, 7.5, 3.6, '#ff8811', '#ffd166', 1.0);
    ellipse(ctx, 14, -23, 2.8, 2.8, '#d97706');
  } else if (variant === 'bone') {
    ctx.fillStyle = '#ffc258'; ctx.strokeStyle = '#b87628'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-11, -24); ctx.lineTo(-13, -35); ctx.lineTo(-5, -29); ctx.lineTo(0, -39); ctx.lineTo(5, -29); ctx.lineTo(13, -35); ctx.lineTo(11, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ellipse(ctx, 0, -40, 1.9, 1.9, '#fff5d6'); ellipse(ctx, -13, -36, 1.7, 1.7, '#ff7ea8'); ellipse(ctx, 13, -36, 1.7, 1.7, '#ff7ea8');
    ellipse(ctx, 0, -28, 3.0, 2.6, '#ff6e9c');
  }
  ctx.restore();
}

/** 绘制 12 位英雄专属精雕 2D 主武器飞弹图元（支持圣剑强化与暴击流光）。 */
function draw2DHeroShot(c, b, heroId = 'bone', time = 0, relicBlade = false) {
  const arsenal = getHeroArsenalProfile(heroId);
  const col = b.crit ? '#ffe46b' : arsenal.accentColor;
  const core = arsenal.coreColor;
  const r = Math.max(4.5, b.r);
  c.save();
  c.translate(b.x, b.y);
  c.rotate(b.angle || 0);
  if (relicBlade) {
    ellipse(c, 0, 0, r * 2.5, r * 1.15, '#ffd46836');
  }
  if (b.boneStorm) {
    c.strokeStyle = '#ffe066bb'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(-r * .3, 0, r * 1.55, -1.15, 1.15); c.stroke();
  }
  if (b.starLance) {
    ellipse(c, -r * .6, 0, r * 2.8, r * .9, '#ffd86b44');
    line(c, -r * 2.4, 0, r * 2.5, 0, '#ffd86b', 3.4);
    c.fillStyle = '#fffaf0';
    c.beginPath(); c.moveTo(r * 2.8, 0); c.lineTo(r * .5, -r * .95); c.lineTo(r * .9, 0); c.lineTo(r * .5, r * .95); c.closePath(); c.fill();
    star2D(c, 0, 0, 4, r * 1.35, r * .5, '#fff6d8', '#ffb84d', 1.0);
    c.restore();
    return;
  }
  if (heroId === 'witch') {
    ellipse(c, -4, 0, r * 1.4, r * .7, '#7ed8ff44');
    star2D(c, 0, 0, 6, r * 1.55, r * .72, col, core, 1.1);
    ellipse(c, 0, 0, r * .55, r * .55, '#ffffff');
  } else if (heroId === 'rogue') {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(r * 1.9, 0);
    c.quadraticCurveTo(0, -r * 1.35, -r * 1.5, -r * .55);
    c.quadraticCurveTo(-r * .45, 0, -r * 1.5, r * .55);
    c.quadraticCurveTo(0, r * 1.35, r * 1.9, 0);
    c.closePath();
    c.fill();
    line(c, -r * .8, 0, r * 1.4, 0, '#ffffff', 1.6);
  } else if (heroId === 'paladin') {
    line(c, -r * 1.7, 0, r * .8, 0, '#d99b38', 2.8);
    rounded(c, r * .2, -r * 1.25, r * 1.25, r * 2.5, 2.4, col);
    line(c, r * .82, -r * .85, r * .82, r * .85, '#ffffff', 1.6);
  } else if (heroId === 'corsair') {
    ellipse(c, -r * 1.2, 0, r * 1.3, r * .72, '#ff7b3855');
    ellipse(c, .5, 0, r * 1.18, r * 1.18, '#2d223b');
    line(c, .5, -r * 1.1, .5, r * 1.1, '#ffd468', 2.2);
    star2D(c, -r * 1.25, 0, 5, r * .95, r * .42, '#ffe066');
  } else if (heroId === 'archon') {
    line(c, -r * 1.8, 0, r * 1.6, 0, '#ffd468', 2.4);
    c.strokeStyle = '#8cecff'; c.lineWidth = 2.0;
    c.beginPath(); c.arc(r * .3, 0, r * 1.2, -1.1, 1.1); c.stroke();
    star2D(c, r * 1.5, 0, 4, r * 1.1, r * .45, '#ffffff', '#ffc854', 1);
  } else if (heroId === 'seraph') {
    c.fillStyle = '#fff6d888';
    c.beginPath(); c.moveTo(-r * .4, 0); c.lineTo(-r * 1.6, -r * 1.3); c.lineTo(r * .5, -r * .3); c.moveTo(-r * .4, 0); c.lineTo(-r * 1.6, r * 1.3); c.lineTo(r * .5, r * .3); c.fill();
    line(c, -r * 1.7, 0, r * 2.0, 0, col, 3.0);
    star2D(c, r * .4, 0, 4, r * 1.15, r * .42, '#ffffff');
  } else if (heroId === 'sovereign') {
    ellipse(c, -r * .5, 0, r * 2.1, r * .85, '#9ef6ff38');
    c.fillStyle = col;
    c.beginPath(); c.moveTo(r * 2.2, 0); c.lineTo(-r * .9, -r * .95); c.lineTo(-r * .35, 0); c.lineTo(-r * .9, r * .95); c.closePath(); c.fill();
    star2D(c, r * .75, 0, 5, r * 1.0, r * .45, '#ffffff', '#7ee8ff', .9);
  } else if (heroId === 'xiyin') {
    // 冬鲸娘·汐音：水系雪鲸潮汐泡与尾鳍浪花流光
    ellipse(c, -r * .9, 0, r * 1.6, r * .95, '#38bdf848');
    ellipse(c, 0, 0, r * 1.75, r * 1.08, col);
    c.fillStyle = '#1d4ed8';
    c.beginPath(); c.moveTo(-r * 1.45, 0); c.lineTo(-r * 2.4, -r * .95); c.lineTo(-r * 2.0, 0); c.lineTo(-r * 2.4, r * .95); c.closePath(); c.fill();
    ellipse(c, -r * .5, -r * .55, r * .34, r * .34, '#e0f2fe');
    star2D(c, r * .55, 0, 6, r * .95, r * .45, '#ffffff');
  } else if (heroId === 'linxue') {
    // 灵鹿姬·凛雪：冰系极光冰晶箭与六棱霜花尾羽
    ellipse(c, -r * .5, 0, r * 2.1, r * .75, '#7ee8ff40');
    line(c, -r * 2.0, 0, r * 2.2, 0, col, 2.8);
    c.fillStyle = '#e0f2fe';
    c.beginPath(); c.moveTo(r * 2.55, 0); c.lineTo(r * .68, -r * .96); c.lineTo(r * 1.12, 0); c.lineTo(r * .68, r * .96); c.closePath(); c.fill();
    star2D(c, -r * 1.25, 0, 6, r * 1.02, r * .42, '#bae6fd', '#ffffff', .8);
  } else if (heroId === 'miaoxing') {
    // 灵猫娘·喵星：雷系粉金异瞳四芒星与跳跃金电弧
    ellipse(c, 0, 0, r * 1.75, r * 1.75, '#ff859840');
    c.strokeStyle = '#ffd93be6'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-r * 1.8, -r * .5); c.lineTo(-r * .7, r * .4); c.lineTo(0, -r * .6); c.lineTo(r * 1.2, r * .4); c.stroke();
    star2D(c, 0, 0, 4, r * 1.82, r * .70, col, '#ffe27a', 1.15);
    ellipse(c, 0, 0, r * .54, r * .54, '#ffffff');
  } else if (heroId === 'yaohua') {
    // 金葵姬·曜华：火系炽阳金葵圣焰花轮与日冕流火尾迹
    ellipse(c, -r * .8, 0, r * 1.9, r * 1.15, '#ff540044');
    star2D(c, 0, 0, 8, r * 1.82, r * .86, col, '#e63946', 1.1);
    ellipse(c, 0, 0, r * .72, r * .72, '#fff6d6');
  } else {
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = r * .92;
    c.beginPath(); c.moveTo(-8, 0); c.lineTo(7, 0); c.stroke();
    ellipse(c, -8, -2.5, r * .65, r * .65, core); ellipse(c, -8, 2.5, r * .65, r * .65, core);
    ellipse(c, 7, -2.5, r * .65, r * .65, col); ellipse(c, 7, 2.5, r * .65, r * .65, col);
    star2D(c, 0, 0, 4, r * .85, r * .36, '#ffe885');
  }
  c.restore();
}

/** 二维战场与展台用同一组武器轮廓。只播放图形，不创建能命中敌人的子弹。 */
export function drawCastOrbit2D(c, heroId, radius, progress, reduced = false, flatten = 1) {
  const { marks } = castStance(heroId);
  c.save();
  c.scale(1, flatten);
  const marker = { r: 5.4 };
  for (let k = 0; k < marks; k++) {
    marker.angle = k * TAU / marks + (reduced ? 0 : progress * 2.2);
    marker.x = Math.cos(marker.angle) * radius;
    marker.y = Math.sin(marker.angle) * radius;
    draw2DHeroShot(c, marker, heroId);
  }
  c.restore();
}

export class ArenaGame {
  /** 绑定目标 Canvas 2D 上下文、注册视口尺寸与页面可见性监听并完成初始尺寸同步。 */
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

  /** 按传入模式、角色、随机种子与工坊加成重置无限关卡全部实体、计时器与伪随机流并启动主循环。 */
  start(options = {}) {
    cancelAnimationFrame(this.raf); this.destroyed = false;
    this.mode = ['standard', 'daily', 'endless'].includes(options.mode) ? options.mode : 'standard';
    this.renderQuality = ['auto', 'balanced', 'high'].includes(options.quality) ? options.quality : 'auto';
    this.characterId = HEROES[options.characterId] ? options.characterId : 'bone';
    this.meta = this.mode === 'daily' ? {} : { ...(options.meta || {}) };
    this.seed = String(options.seed ?? Date.now()); this.rng = createRng(this.seed);
    this.spawnRng = createRng(this.seed + ':spawns'); this.upgradeRng = createRng(this.seed + ':upgrades'); this.fxRng = createRng(this.seed + ':visuals'); this.shrineRng = createRng(this.seed + ':shrines'); this.podRng = createRng(this.seed + ':pods'); this.relicRng = createRng(this.seed + ':relics'); this.celestialRng = createRng(this.seed + ':celestial'); this.covenantRng = createRng(this.seed + ':covenants'); this.championRng = createRng(this.seed + ':champions');
    this.sound = options.sound !== false; this.reducedMotion = Boolean(options.reducedMotion);
    this.upgrades = Object.fromEntries(Object.keys(UPGRADE_CAPS).map(id => [id, 0]));
    if (this.characterId === 'witch') this.upgrades.orbit = 1;
    if (this.characterId === 'paladin') this.upgrades.shield = 1;
    if (this.characterId === 'corsair') this.upgrades.multishot = 1;
    if (this.characterId === 'archon') this.upgrades.lightning = 1;
    if (this.characterId === 'sovereign') { this.upgrades.multishot = 1; this.upgrades.pierce = 1; }
    if (this.characterId === 'xiyin') { this.upgrades.multishot = 1; this.upgrades.pierce = 1; this.upgrades.orbit = 1; this.upgrades.freeze = 1; }
    if (this.characterId === 'linxue') { this.upgrades.multishot = 1; this.upgrades.pierce = 1; this.upgrades.shield = 1; }
    if (this.characterId === 'miaoxing') { this.upgrades.multishot = 2; this.upgrades.lightning = 1; this.upgrades.orbit = 1; }
    if (this.characterId === 'yaohua') { this.upgrades.multishot = 2; this.upgrades.pierce = 1; }
    this.runHealthBonus = 0;
    this.rebuildStats();
    this.player = { x: 0, y: 0, r: 16, hp: this.stats.maxHp, invincible: 0, dashTime: 0, dashX: 1, dashY: 0, facing: 1 };
    this.camera = { x: 0, y: 0 }; this.input = { x: 0, y: 0 }; this.lastDirection = { x: 1, y: 0 };
    this.time = 0; this.level = 1; this.xp = 0; this.xpNext = 10; this.kills = 0; this.score = 0; this.bonusBones = 0;
    this.bosses = 0; this.bossesSpawned = 0; this.wave = 1; this.chapter = 1; this.dawnCleared = false;
    this.enemyId = 0; this.currentBiomeId = 'sanctuary'; this.visitedBiomes = new Set(['sanctuary']);
    this.enemies = []; this.shots = []; this.enemyShots = []; this.gems = []; this.hearts = [];
    this.shrines = []; this.shrineId = 0; this.pods = []; this.podId = 0; this.obelisks = []; this.obeliskId = 0;
    this.relics = []; this.relicId = 0; this.relicsCollected = 0; this.relicBladeTimer = 0; this.relicPlumeTimer = 0; this.relicDrumTimer = 0; this.relicDrumPulse = 0; this.relicDragonTimer = 0; this.relicDragonPulse = 0;
    this.relicVault = { star_blade: 0, chrono_hourglass: 0, aurora_plume: 0, nova_chalice: 0, thunder_drum: 0, dragon_seal: 0 };
    this.relicResonance = evaluateRelicResonanceTree(this.relicVault, 1);
    this.imperialSwordTimer = 2.6; this.chronoTempestTimer = 3.2; this.auroraSanctuaryTimer = 5.5; this.auroraAegisCounter = 0;
    this.covenantGates = []; this.covenantGateId = 0; this.covenantTimer = 24; this.activeCovenant = null; this.covenantHazardTick = 3.4; this.covenantStacks = { crimson_hunt: 0, eclipse_aegis: 0, void_singularity: 0 }; this.covenantsCompleted = 0;
    this.celestialEvent = null; this.celestialTimer = 0; this.celestialNextTimer = 42; this.meteorStrikeTimer = 0; this.meteors = [];
    this.petShots = []; this.skillBursts = []; this.reactionBursts = []; this.impactBursts = []; this.stageWarpTimer = 0;
    this.reactionCount = 0; this.reactionsById = {}; this.lastReaction = null;
    this.nexuses = []; this.nexusId = 0; this.nexusTimer = 17; this.nexusInfusion = null; this.nexusesActivated = 0;
    this.gravityWells = []; this.bossHazards = []; this.bossHazardId = 0;
    this.fireCount = 0; this.aegisNovaTimer = 4.2; this.lotusPulseTimer = 2.0; this.galaxyVortexTimer = 3.8; this.tempestDuetTimer = 3.0;
    this.apotheosisActive = false; this.apotheosisTimer = 4.0;
    this.particles = []; this.labels = []; this.arcs = []; this.rings = []; this.evolutions = new Set(); this.hyperDuets = new Set();
    this.familiarSpec = getHeroFamiliarSpirit(this.characterId);
    this.familiarActive = this.mode !== 'daily' && this.level >= (this.familiarSpec?.awakenLevel || 6);
    this.familiarAscended = false;
    this.familiarFireTimer = 1.65;
    this.familiarShotsFired = 0;
    this.unisonBursts = [];
    this.unisonCasts = 0;
    this.championTimer = 28;
    this.championsSlain = 0;
    this.dashWakes = [];
    this.perfectDodgeCd = 0;
    this.perfectDodges = 0;
    this.astralReflexTimer = 0;
    this.grandConvergenceActive = false;
    this.convergenceCount = 0;
    this.convergenceBursts = [];
    this.turrets = [];
    this.turretId = 0;
    this.turretsDeployed = 0;
    this.aegisParries = 0;
    this.expeditionTier = 0;
    this.podDrones = [];
    this.podDroneId = 0;
    this.dronesDeployed = 0;
    this.comboNovas = 0;
    this.shrinesActivated = 0;
    this.visitedShrineKinds = new Set();
    this.shrineTrinityAwakened = false;
    this.trinityPulseTimer = 1.6;
    this.trinityShotsFired = 0;
    this.championSigils = new Set();
    this.championRegaliaAwakened = false;
    this.spawnTimer = 1; this.fireTimer = .4; this.lightningTimer = 2; this.dashCooldown = 0; this.skillCooldown = 0; this.shieldCooldown = 0;
    this.player.shockTimer = 0; this.player.drenchedTimer = 0; this.player.chillTimer = 0; this.player.burnTimer = 0; this.player.burnDps = 0; this.player.burnTick = 0;
    const initAegis = this.characterId === 'linxue' || this.characterId === 'miaoxing' || this.characterId === 'yaohua'
      ? 2
      : (this.characterId === 'paladin' || this.characterId === 'seraph' || this.characterId === 'sovereign' || this.characterId === 'xiyin' ? 1 : 0);
    this.aegisCharges = this.mode !== 'daily' ? initAegis : 0;
    this.xpBoostTimer = 0; this.shrineTimer = 16; this.podTimer = 21; this.obeliskTimer = 11; this.goblinTimer = 24; this.relicTimer = 29;
    this.auraTimer = .45; this.dragonCannonTimer = .95; this.petFireTimer = 1.6; this.frenzyTimer = 0; this.combo = 0; this.maxCombo = 0; this.comboTimer = 0;
    this.shake = 0; this.hudTimer = 0; this.pendingChoices = []; this.state = 'playing';
    const openingStory = getInfiniteStageNarrative(1, 'sanctuary', this.characterId);
    this.currentStory = openingStory;
    const openingCast = this.mode === 'daily'
      ? ['ghost', 'ghost', 'ghost', 'ghost', 'ghost']
      : ['strawpirate', 'ggbondpig', 'totorospirit', 'pikamouse', 'snowking', 'tmallcat'];
    for (const sp of openingCast) this.spawnEnemy(sp);
    this.lastFrame = performance.now(); this.resize(); this.emitHud();
    this.cb.onEvent?.({ type: 'start', title: openingStory.title, text: openingStory.line });
    this.raf = requestAnimationFrame(t => this.frame(t));
  }

  /** 归一化玩家输入的二维方向向量并限制最大模长为 1。 */
  setInput({ x = 0, y = 0 } = {}) {
    const length = Math.hypot(x, y);
    this.input = { x: length > 1 ? x / length : x, y: length > 1 ? y / length : y };
  }
  /** 切换合成音效开关状态。 */
  setSound(on) { this.sound = Boolean(on); }
  /** 将进行中的战局切换为暂停状态并清空残留移动向量。 */
  pause() { if (this.state === 'playing') { this.state = 'paused'; this.setInput(); cancelAnimationFrame(this.raf); this.raf = 0; this.emitHud(); } }
  /** 从暂停状态恢复战局模拟并重置上一帧时间戳防止大步长跳变。 */
  resume() { if (this.state === 'paused') { this.state = 'playing'; this.lastFrame = performance.now(); this.raf = requestAnimationFrame(t => this.frame(t)); } }

  /** 触发带短暂无敌帧、粒子拖尾与（非每日试炼）九系 3D 踏星星痕的定向冲刺；冷却未就绪或非运行态时返回 false。 */
  dash() {
    if (this.state !== 'playing' || this.dashCooldown > 0) return false;
    const p = this.player, move = Math.hypot(this.input.x, this.input.y) > .1 ? this.input : this.lastDirection;
    p.dashX = move.x; p.dashY = move.y; p.dashTime = .19; p.invincible = Math.max(.32, p.invincible);
    this.dashCooldown = this.stats.dashMax; this.tone(220, .12, 'sawtooth', .03, 700);
    this.puff(p.x, p.y, COLORS.lilac, 13, 110);
    if (this.mode !== 'daily') {
      const wakeSpec = getHeroDashWake(this.characterId);
      const estDist = this.stats.speed * 4.4 * .19;
      if (!this.dashWakes) this.dashWakes = [];
      this.dashWakes.push({
        id: wakeSpec.id,
        element: wakeSpec.element,
        motif: wakeSpec.motif,
        color: wakeSpec.color,
        accent: wakeSpec.accent,
        x0: p.x,
        y0: p.y,
        x1: p.x + move.x * estDist,
        y1: p.y + move.y * estDist,
        life: 2.2,
        maxLife: 2.2,
        tick: 0.08,
      });
      if (this.dashWakes.length > 4) this.dashWakes.shift();
    }
    this.emitHud(); return true;
  }

  /** 在冲刺无敌窗口内穿行擦过敌方飞弹时触发极星闪避：吞噬普通敌弹、返还双技能冷却、开启极星洞察并瞬发 3 枚互补元素飞刃。 */
  triggerPerfectDodgeCounter(grazedShot = null) {
    if (this.mode === 'daily' || !this.player || (this.perfectDodgeCd || 0) > 0) return false;
    const p = this.player;
    this.perfectDodgeCd = 1.4;
    this.perfectDodges = (this.perfectDodges || 0) + 1;
    this.astralReflexTimer = Math.max(this.astralReflexTimer || 0, 2.5);
    this.dashCooldown = Math.max(0.22, (this.dashCooldown || 0) - this.stats.dashMax * .45);
    this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - 1.5);
    if (grazedShot && !grazedShot.boss) grazedShot.life = 0;

    const fam = this.familiarSpec || getHeroFamiliarSpirit(this.characterId);
    const elem = fam?.assistElement || getHeroElementProfile(this.characterId).id;
    const col = fam?.color || '#7ef9ff';
    const acc = fam?.accent || '#ffe278';
    const counterDmg = (this.stats.damage * 1.25 + this.level * 5.6) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
    const targets = this.enemies.filter(e => !e.dead && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p));
    for (let i = 0; i < 3; i++) {
      const tgt = targets.length ? targets[i % targets.length] : null;
      const a = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) + (i - 1) * .12 : ((i / 3) * TAU);
      this.petShots.push({
        x: p.x,
        y: p.y - 8,
        vx: Math.cos(a) * 540,
        vy: Math.sin(a) * 540,
        r: 7.0,
        damage: counterDmg,
        life: 1.25,
        targetId: tgt ? tgt.id : -1,
        familiar: true,
        counterLance: true,
        element: elem,
        color: col,
        accent: acc,
      });
    }
    this.rings.push({ x: p.x, y: p.y, r: 12, max: 145, life: .48, color: col });
    this.float(p.x, p.y - 44, '✧ 极星闪避 · 时空星反!', col, true);
    this.chord([587.33, 880, 1174.66], .20, 'triangle', .028);
    return true;
  }

  /** 判断当前英雄是否已达成主动奥义神圣进化条件（已觉醒任一超武或角色等级达到 Lv.12+）。 */
  isHeroSkillAwakened() {
    return Boolean((this.evolutions && this.evolutions.size >= 1) || (this.level || 1) >= 12);
  }

  /** 释放当前出战英雄的专属主动战技（觉醒超武或 Lv.12+ 后自动进化为本命神圣奥义并展开双环神阵）。 */
  castHeroSkill() {
    if (this.state !== 'playing' || this.skillCooldown > 0 || !this.player) return false;
    const p = this.player;
    const cid = this.characterId || 'bone';
    const awakened = this.isHeroSkillAwakened();
    const awkCfg = getHeroSkillAwakening(cid);
    const baseDmg = this.stats.damage * (this.relicBladeTimer > 0 ? 1.35 : 1);
    this.skillCooldown = this.stats.skillMax || 11.5;
    p.invincible = Math.max(p.invincible, awakened ? .88 : .65);
    const arsenal = getHeroArsenalProfile(cid);
    this.skillBursts.push({
      kind: cid,
      x: p.x,
      y: p.y,
      age: 0,
      duration: awakened ? 1.15 : .95,
      color: awakened ? awkCfg.color : arsenal.accentColor,
      awakened,
    });
    if (this.skillBursts.length > 6) this.skillBursts.shift();

    if (cid === 'witch') {
      const clearR = awakened ? 300 : 250;
      const freezeR = awakened ? 305 : 265;
      this.enemyShots = this.enemyShots.filter(b => distance(b, p) > clearR);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < freezeR) {
        e.slow = Math.max(e.slow || 0, awakened ? 4.8 : 3.8); e.slowFactor = awakened ? .22 : .28;
        this.hit(e, baseDmg * (awakened ? 2.95 : 2.35), true);
      }
      const shotCount = awakened ? 14 : 10;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * (awakened ? 495 : 460), vy: Math.sin(a) * (awakened ? 495 : 460), damage: baseDmg * (awakened ? 1.95 : 1.65), crit: true, r: this.stats.shotSize * 1.28, life: 1.0, pierce: awakened ? 3 : 2, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) {
        if (!this.gravityWells) this.gravityWells = [];
        this.gravityWells.push({ x: p.x, y: p.y, r: 165, age: 0, life: 2.4, maxLife: 2.4, tick: .1 });
        if (this.gravityWells.length > 3) this.gravityWells.shift();
      }
      this.rings.push({ x: p.x, y: p.y, r: 18, max: freezeR, life: .82, color: '#8ef8e4' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '极寒冰星阵!', '#8ef8e4');
    } else if (cid === 'rogue') {
      p.invincible = Math.max(p.invincible, awakened ? 1.35 : 1.15);
      this.frenzyTimer = Math.max(this.frenzyTimer || 0, awakened ? 4.5 : 3.5);
      const shotCount = awakened ? 18 : 12;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 635, vy: Math.sin(a) * 635, damage: baseDmg * (awakened ? 2.45 : 2.1), crit: true, r: this.stats.shotSize * 1.18, life: .86, pierce: awakened ? 4 : 3, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) {
        const nearest = this.enemies.filter(e => !e.dead && distance(e, p) < 560).sort((a, b) => distance(a, p) - distance(b, p))[0];
        const aim = nearest ? Math.atan2(nearest.y - p.y, nearest.x - p.x) : (p.facing < 0 ? Math.PI : 0);
        for (const sp of [-0.1, 0.1]) {
          const la = aim + sp;
          this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(la) * 760, vy: Math.sin(la) * 760, damage: baseDmg * 2.9, crit: true, r: this.stats.shotSize * 1.55, life: 1.2, pierce: 12, hits: new Set(), angle: la, heroId: cid, starLance: true });
        }
      }
      this.rings.push({ x: p.x, y: p.y, r: 16, max: awakened ? 245 : 210, life: .62, color: '#9ef2ff' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '幻影千刃舞!', '#9ef2ff');
    } else if (cid === 'paladin') {
      const heal = Math.max(24, Math.round(this.stats.maxHp * (awakened ? .28 : .24)));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      if (this.mode !== 'daily') this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + (awakened ? 2 : 1));
      const clearR = awakened ? 265 : 220;
      const slamR = awakened ? 275 : 245;
      this.enemyShots = this.enemyShots.filter(b => distance(b, p) > clearR);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < slamR) {
        const d = distance(e, p) || 1;
        if (!e.boss) { e.x += (e.x - p.x) / d * 48; e.y += (e.y - p.y) / d * 48; }
        e.slow = Math.max(e.slow || 0, 2.5); e.slowFactor = .4;
        this.hit(e, baseDmg * (awakened ? 3.25 : 2.7), true);
      }
      if (awakened) this.triggerSolarAegisPulse(1.15);
      this.rings.push({ x: p.x, y: p.y, r: 18, max: slamR, life: .82, color: '#ffe28a' });
      this.castLabel(`${awakened ? awkCfg.awakenedName : '圣域天罚'} +${heal}!`, '#ffe28a');
    } else if (cid === 'corsair') {
      const targets = this.enemies.filter(e => !e.dead && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p));
      const salvos = awakened ? 10 : 6;
      const blastR = awakened ? 145 : 132;
      for (let i = 0; i < salvos; i++) {
        const t = targets[i];
        const a = (i / salvos) * TAU;
        const bx = t ? t.x : p.x + Math.cos(a) * 155;
        const by = t ? t.y : p.y + Math.sin(a) * 155;
        this.rings.push({ x: bx, y: by, r: 10, max: blastR, life: .66, color: awakened ? '#ffd452' : '#ff7664' });
        this.puff(bx, by, '#ffb854', 10, 118);
        for (const other of this.enemies) if (!other.dead && Math.hypot(other.x - bx, other.y - by) < blastR) {
          this.hit(other, baseDmg * (awakened ? 2.65 : 2.25), true, false);
        }
      }
      for (const g of this.gems) if (awakened || distance(g, p) < 360) g.attracted = true;
      if (awakened && this.mode !== 'daily') {
        for (let gi = 0; gi < 3; gi++) {
          const ga = (gi / 3) * TAU;
          this.gems.push({ x: p.x + Math.cos(ga) * 32, y: p.y + Math.sin(ga) * 32, value: 6, r: 7, attracted: true, rare: true });
        }
      }
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '皇家舰炮轰炸!', '#ffb854');
    } else if (cid === 'archon') {
      this.frenzyTimer = Math.max(this.frenzyTimer || 0, awakened ? 5.5 : 4.5);
      const strikeCap = awakened ? 14 : 10;
      const targets = this.enemies.filter(e => !e.dead && distance(e, p) < (awakened ? 500 : 450)).sort((a, b) => distance(a, p) - distance(b, p)).slice(0, strikeCap);
      for (const tgt of targets) {
        this.arcs.push({ ax: p.x, ay: p.y - 18, bx: tgt.x, by: tgt.y, life: .36, offset: (this.fxRng() - .5) * 38 });
        this.rings.push({ x: tgt.x, y: tgt.y, r: 8, max: 88, life: .48, color: awakened ? '#d896ff' : '#ffe066' });
        this.hit(tgt, baseDmg * (awakened ? 3.45 : 2.9), true);
      }
      if (awakened) this.relicDrumTimer = Math.max(this.relicDrumTimer || 0, 5.0);
      this.rings.push({ x: p.x, y: p.y, r: 20, max: awakened ? 295 : 260, life: .72, color: '#ffc854' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '九霄万雷引!', '#ffe066');
    } else if (cid === 'seraph') {
      this.enemyShots.length = 0;
      const heal = Math.max(30, Math.round(this.stats.maxHp * (awakened ? .32 : .28)));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      if (this.mode !== 'daily') this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + (awakened ? 2 : 1));
      const shotCount = awakened ? 20 : 16;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 575, vy: Math.sin(a) * 575, damage: baseDmg * (awakened ? 2.8 : 2.35), crit: true, r: this.stats.shotSize * 1.38, life: 1.05, pierce: awakened ? 5 : 4, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) {
        const lotusTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 340).slice(0, 6);
        for (const lt of lotusTargets) {
          this.arcs.push({ ax: p.x, ay: p.y - 10, bx: lt.x, by: lt.y, life: .28, offset: (this.fxRng() - .5) * 18 });
          this.hit(lt, baseDmg * 1.35, true, false);
        }
        this.rings.push({ x: p.x, y: p.y, r: 16, max: 235, life: .65, color: '#ff6b9d' });
      }
      this.rings.push({ x: p.x, y: p.y, r: 22, max: awakened ? 350 : 320, life: .88, color: '#fff098' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '炽天六翼圣裁!', '#fff098');
    } else if (cid === 'sovereign') {
      this.enemyShots.length = 0;
      for (const g of this.gems) g.attracted = true;
      this.frenzyTimer = Math.max(this.frenzyTimer || 0, awakened ? 6.0 : 5.0);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < (awakened ? 430 : 380)) {
        this.arcs.push({ ax: p.x, ay: p.y - 16, bx: e.x, by: e.y, life: .34, offset: (this.fxRng() - .5) * 30 });
        this.hit(e, baseDmg * (awakened ? 4.03 : 3.1), true, false);
      }
      const shotCount = awakened ? 20 : 16;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, damage: baseDmg * (awakened ? 2.95 : 2.4), crit: true, r: this.stats.shotSize * 1.44, life: 1.1, pierce: awakened ? 6 : 5, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) this.relicDragonTimer = Math.max(this.relicDragonTimer || 0, 6.0);
      this.rings.push({ x: p.x, y: p.y, r: 26, max: awakened ? 405 : 370, life: .95, color: '#ffd452' });
      this.rings.push({ x: p.x, y: p.y, r: 14, max: 255, life: .72, color: '#7ee8ff' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '万象双龙灭世!', '#ffd452');
    } else if (cid === 'xiyin') {
      this.enemyShots.length = 0;
      const heal = Math.round(this.stats.maxHp * (awakened ? .26 : .18));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < (awakened ? 355 : 300)) {
        e.slow = Math.max(e.slow || 0, awakened ? 5.0 : 4.0); e.slowFactor = .24;
        this.hit(e, baseDmg * (awakened ? 3.1 : 2.45), true);
      }
      const shotCount = awakened ? 20 : 16;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, damage: baseDmg * (awakened ? 2.45 : 1.95), crit: true, r: this.stats.shotSize * 1.38, life: 1.05, pierce: awakened ? 6 : 4, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) {
        if (!this.gravityWells) this.gravityWells = [];
        this.gravityWells.push({ x: p.x, y: p.y, r: 145, age: 0, life: 2.6, maxLife: 2.6, tick: .2, color: '#56b4ff' });
      }
      this.rings.push({ x: p.x, y: p.y, r: 22, max: awakened ? 360 : 305, life: .88, color: '#56b4ff' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '雪鲸沧海潮汐!', '#76d4ff');
    } else if (cid === 'linxue') {
      this.enemyShots = this.enemyShots.filter(b => distance(b, p) > (awakened ? 340 : 280));
      const heal = Math.round(this.stats.maxHp * (awakened ? .32 : .24));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + (awakened ? 2 : 1));
      const shotCount = awakened ? 22 : 18;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 630, vy: Math.sin(a) * 630, damage: baseDmg * (awakened ? 2.55 : 2.05), crit: true, r: this.stats.shotSize * 1.34, life: 1.08, pierce: awakened ? 7 : 5, hits: new Set(), angle: a, heroId: cid, starLance: awakened && i % 4 === 0 });
      }
      if (awakened) this.triggerSolarAegisPulse();
      this.rings.push({ x: p.x, y: p.y, r: 20, max: awakened ? 350 : 295, life: .85, color: '#64f0c8' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '霜鹿极光箭雨!', '#7efce8');
    } else if (cid === 'miaoxing') {
      this.enemyShots.length = 0;
      for (const g of this.gems) g.attracted = true;
      const targets = this.enemies.filter(e => !e.dead && distance(e, p) < 420).sort((a, b) => distance(a, p) - distance(b, p));
      const bolts = awakened ? 18 : 14;
      for (let i = 0; i < bolts; i++) {
        const tgt = targets.length ? targets[i % targets.length] : null;
        if (tgt && !tgt.dead) {
          this.arcs.push({ ax: p.x, ay: p.y - 12, bx: tgt.x, by: tgt.y, offset: (this.fxRng() - .5) * 26, life: .28 });
          this.hit(tgt, baseDmg * (awakened ? 2.75 : 2.15), true, false);
        }
      }
      const shotCount = awakened ? 18 : 14;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 610, vy: Math.sin(a) * 610, damage: baseDmg * (awakened ? 2.55 : 2.0), crit: true, r: this.stats.shotSize * 1.42, life: 1.05, pierce: 5, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) this.relicDrumTimer = Math.max(this.relicDrumTimer || 0, 6.0);
      this.rings.push({ x: p.x, y: p.y, r: 24, max: awakened ? 390 : 340, life: .92, color: '#ff8598' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '九喵虹星狂欢!', '#ff9ebb');
    } else if (cid === 'yaohua') {
      this.enemyShots.length = 0;
      for (const g of this.gems) g.attracted = true;
      const heal = Math.round(this.stats.maxHp * (awakened ? .35 : .26));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < (awakened ? 440 : 380)) {
        this.hit(e, baseDmg * (awakened ? 3.85 : 3.05), true, false);
      }
      const shotCount = awakened ? 24 : 20;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 660, vy: Math.sin(a) * 660, damage: baseDmg * (awakened ? 3.05 : 2.45), crit: true, r: this.stats.shotSize * 1.48, life: 1.12, pierce: awakened ? 7 : 5, hits: new Set(), angle: a, heroId: cid });
      }
      if (awakened) this.relicDragonTimer = Math.max(this.relicDragonTimer || 0, 6.0);
      this.rings.push({ x: p.x, y: p.y, r: 26, max: awakened ? 420 : 375, life: .96, color: '#ffb703' });
      this.rings.push({ x: p.x, y: p.y, r: 14, max: 265, life: .74, color: '#e63946' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '金葵炽阳盛典!', '#ffd166');
    } else {
      const clearR = awakened ? 215 : 175;
      const hitR = awakened ? 230 : 190;
      this.enemyShots = this.enemyShots.filter(b => distance(b, p) > clearR);
      for (const e of this.enemies) if (!e.dead && distance(e, p) < hitR) {
        const d = distance(e, p) || 1;
        if (!e.boss) { e.x += (e.x - p.x) / d * 44; e.y += (e.y - p.y) / d * 44; }
        this.hit(e, baseDmg * (awakened ? 2.85 : 2.2), true);
      }
      const shotCount = awakened ? 14 : 8;
      for (let i = 0; i < shotCount; i++) {
        const a = (i / shotCount) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * (awakened ? 545 : 510), vy: Math.sin(a) * (awakened ? 545 : 510), damage: baseDmg * (awakened ? 2.25 : 1.75), crit: true, r: this.stats.shotSize * 1.28, life: .92, pierce: awakened ? 4 : 2, hits: new Set(), angle: a, heroId: cid, boneStorm: awakened });
      }
      this.rings.push({ x: p.x, y: p.y, r: 16, max: hitR, life: .72, color: '#ffd878' });
      this.castLabel(awakened ? `${awkCfg.awakenedName}!` : '旋风骨锤!', '#ffd878');
    }
    if (this.mode !== 'daily' && this.familiarActive) {
      this.triggerFamiliarUnisonUltimate(baseDmg, awakened);
    }
    this.shake = this.reducedMotion ? 0 : (awakened ? 4.4 : 3.5);
    this.chord(awakened ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5], .28, 'triangle', .034);
    this.emitHud();
    return true;
  }

  /** 在本命 3D 星灵已伴飞时，响应英雄 [F] 主动战技同步释放星灵合击奥义（雪鲸潮汐涡 / 霜角破界阵 / 异瞳星雷阵 / 日冕圣炎轮）。 */
  triggerFamiliarUnisonUltimate(baseDmg = 30, awakened = false) {
    if (this.mode === 'daily' || !this.familiarActive || !this.player) return null;
    const p = this.player;
    if (!this.familiarSpec) this.familiarSpec = getHeroFamiliarSpirit(this.characterId);
    const spec = this.familiarSpec;
    const unison = getFamiliarUnisonUltimate(spec.id);
    const ascMul = this.familiarAscended ? 1.32 : 1.0;
    const awkMul = awakened ? 1.15 : 1.0;
    const apMul = this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1.0;
    const rad = Math.round((unison.radius || 240) * (this.familiarAscended ? 1.15 : 1.0));
    const dmg = Math.max(22, baseDmg * 1.45 * ascMul * awkMul * apMul);
    this.unisonCasts = (this.unisonCasts || 0) + 1;
    if (!this.unisonBursts) this.unisonBursts = [];
    this.unisonBursts.push({
      id: unison.id,
      motif: unison.motif,
      x: p.x,
      y: p.y,
      r: rad,
      color: unison.color,
      accent: unison.accent,
      ascended: Boolean(this.familiarAscended),
      age: 0,
      duration: 0.88,
    });
    if (this.unisonBursts.length > 6) this.unisonBursts.shift();
    this.rings.push({ x: p.x, y: p.y, r: 22, max: rad, life: .68, color: unison.color });

    if (unison.motif === 'whale') {
      this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > rad * .88);
      for (const e of this.enemies) {
        if (e.dead || distance(e, p) > rad) continue;
        const d = distance(e, p) || 1;
        if (!e.boss && !e.bossOrb && !e.goblin && d > 28) {
          e.x += ((p.x - e.x) / d) * 34;
          e.y += ((p.y - e.y) / d) * 34;
        }
        e.drenchedTimer = Math.max(e.drenchedTimer || 0, 2.2);
        if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, dmg, spec.assistElement, false);
        if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, dmg, spec.assistElement, false);
        this.hit(e, dmg, true, false);
        if (!e.dead) {
          this.triggerElementalSymphonyReaction(e, spec.assistElement, dmg);
        }
      }
    } else if (unison.motif === 'antler') {
      const lanceCount = this.familiarAscended ? 12 : 8;
      for (let i = 0; i < lanceCount; i++) {
        const a = (i / lanceCount) * TAU + (this.time || 0) * .35;
        this.shots.push({
          x: p.x,
          y: p.y - 7,
          vx: Math.cos(a) * 615,
          vy: Math.sin(a) * 615,
          damage: dmg * .82,
          crit: true,
          starLance: true,
          r: this.stats.shotSize * 1.26,
          life: .66,
          pierce: this.familiarAscended ? 5 : 3,
          hits: new Set(),
          angle: a,
          heroId: this.characterId,
          infusionElem: spec.assistElement,
        });
      }
      for (const e of this.enemies) {
        if (e.dead || distance(e, p) > rad) continue;
        if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, dmg * 2.2, spec.assistElement, false);
        if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, dmg * 2.2, spec.assistElement, false);
        this.hit(e, dmg * .75, true, false);
        if (!e.dead) this.triggerElementalSymphonyReaction(e, spec.assistElement, dmg);
      }
    } else if (unison.motif === 'starcat') {
      if (this.familiarAscended) {
        const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
        this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + 1);
      }
      const chainCount = this.familiarAscended ? 9 : 6;
      const near = this.enemies.filter(e => !e.dead && distance(e, p) < rad * 1.15).sort((a, b) => distance(a, p) - distance(b, p));
      for (let i = 0; i < chainCount; i++) {
        const tgt = near.length ? near[i % near.length] : null;
        if (!tgt || tgt.dead) continue;
        this.arcs.push({ ax: p.x + 24, ay: p.y - 16, bx: tgt.x, by: tgt.y, life: .28, offset: (this.fxRng() - .5) * 24 });
        if (tgt.boss && (tgt.wardHp || 0) > 0) this.damageBossElementalWard(tgt, dmg, spec.assistElement, false);
        if ((tgt.championWardHp || 0) > 0) this.damageChampionWard(tgt, dmg, spec.assistElement, false);
        this.hit(tgt, dmg * .92, true, false);
        if (!tgt.dead) {
          if (spec.assistElement === 'water') tgt.drenchedTimer = Math.max(tgt.drenchedTimer || 0, 2.0);
          else tgt.shockTimer = Math.max(tgt.shockTimer || 0, 1.8);
          this.triggerElementalSymphonyReaction(tgt, spec.assistElement, dmg);
        }
      }
    } else {
      const healPct = this.familiarAscended ? .15 : .10;
      const heal = Math.max(12, Math.round(this.stats.maxHp * healPct));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      for (let gi = 0; gi < 2; gi++) {
        const ga = (gi / 2) * TAU + .6;
        this.gems.push({ x: p.x + Math.cos(ga) * 32, y: p.y + Math.sin(ga) * 32, value: 12 + this.level * 2, rare: true, attracted: true });
      }
      for (const e of this.enemies) {
        if (e.dead || distance(e, p) > rad) continue;
        e.burnTimer = Math.max(e.burnTimer || 0, 2.4);
        e.burnDps = Math.max(e.burnDps || 0, dmg * .28);
        e.chillTimer = Math.max(e.chillTimer || 0, 2.0);
        if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, dmg, spec.assistElement, false);
        if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, dmg, spec.assistElement, false);
        this.hit(e, dmg, true, false);
        if (!e.dead) this.triggerElementalSymphonyReaction(e, spec.assistElement, dmg);
      }
    }
    this.castLabel(`${unison.glyph} 合击 · ${unison.shortTag}`, unison.color, `合击·${unison.shortTag}`, 52);
    return unison;
  }

  /** 在非每日试炼模式下执行指定战术道具效果（全屏聚星、星云清屏、圣盾回血）。 */
  useTacticalItem(itemId, commitInventory) {
    if (this.state !== 'playing' || this.mode === 'daily' || !this.player) return false;
    if (!['star_magnet', 'cosmic_nova', 'aegis_tonic'].includes(itemId)) return false;
    const p = this.player;
    const shieldCap = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
    if (itemId === 'aegis_tonic' && p.hp >= this.stats.maxHp && this.aegisCharges >= shieldCap) return false;
    // 先完成所有适用性校验，再同步落盘，避免拒绝操作扣库存或写入失败仍施放。
    if (commitInventory && !commitInventory()) return false;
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
      const heal = Math.min(this.stats.maxHp - p.hp, Math.round(this.stats.maxHp * .6));
      p.hp += heal;
      this.aegisCharges = Math.min(shieldCap, (this.aegisCharges || 0) + 2);
      p.invincible = Math.max(p.invincible, 1.0);
      this.rings.push({ x: p.x, y: p.y, r: 18, max: 140, life: .6, color: COLORS.mint });
      this.float(p.x, p.y - 34, `+${Math.round(heal)} 圣盾×${this.aegisCharges}`, COLORS.mint, true);
      this.tone(620, .2, 'triangle', .04, 980);
      this.cb.onEvent?.({ type: 'evolution', text: '⬡ 星辉圣盾饮 · 生命恢复 + 星辉护盾！' });
      this.emitHud();
      return true;
    }
    return false;
  }

  // 圣印和契约是本局实际发放的奖励，独立于异能等级及只计前三层的契约标记。
  rebuildStats(extraHealth = 0) {
    this.runHealthBonus += extraHealth;
    this.stats = getPlayerStats(this.characterId, this.meta, this.upgrades);
    this.stats.maxHp += this.runHealthBonus;
  }

  /** 应用三选一升级选项、重算角色属性面板并检查超武进化配方。 */
  chooseUpgrade(id) {
    if (this.state !== 'upgrade' || !this.pendingChoices.includes(id) || this.upgrades[id] >= UPGRADE_CAPS[id]) return false;
    this.upgrades[id]++;
    this.rebuildStats();
    if (id === 'vitality') this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 22);
    this.player.invincible = Math.max(this.player.invincible, .8);
    this.pendingChoices = []; this.state = 'playing'; this.lastFrame = performance.now();
    this.tone(550, .18, 'sine', .05, 1000); this.checkEvolutions(); this.emitHud(); return true;
  }

  /** 检查当前已选异能等级是否满足 8 曜超武共鸣进化条件，首次达成时触发觉醒和弦、冲击波与初醒赐福。 */
  checkEvolutions() {
    const u = this.upgrades;
    const recipes = [
      ['orbit', u.orbit >= 4 && u.speed >= 3, '灵魂星环', '#7ed8ff'],
      ['lightning', u.lightning >= 4 && u.haste >= 3, '雷霆共鸣', '#64f0c8'],
      ['bone', u.damage >= 5 && u.multishot >= 3, '白骨风暴', '#ffc452'],
      ['frost', u.freeze >= 4 && u.blast >= 4, '极寒星爆', '#7ee4ff'],
      ['lance', u.pierce >= 3 && u.crit >= 4, '破晓贯星枪', '#ffd86b'],
      ['aegis', u.shield >= 4 && u.vitality >= 4, '炽阳圣盾域', '#64f0c8'],
      ['crimson', u.vampirism >= 4 && u.regen >= 4, '涅槃红莲域', '#ff6b9d'],
      ['galaxy', u.range >= 4 && u.size >= 4, '星河引力涡', '#b892ff'],
    ];
    for (const [id, ready, name, col] of recipes) if (ready && !this.evolutions.has(id)) {
      this.evolutions.add(id);
      if (id === 'aegis' && this.player) {
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 35);
        if (this.mode !== 'daily') this.aegisCharges = Math.min(6, (this.aegisCharges || 0) + 1);
      }
      this.cb.onEvent?.({ type: 'evolution', text: '武器进化 · ' + name });
      this.chord([523.25, 659.25, 783.99, 1046.5], .32, 'triangle', .032);
      this.rings.push({ x: this.player.x, y: this.player.y, r: 20, max: 220, life: .8, color: col || COLORS.orange });
    }
    if (!this.hyperDuets) this.hyperDuets = new Set();
    const duetState = evaluateHyperWeaponDuets(this.evolutions);
    for (const duet of duetState.active) {
      if (this.hyperDuets.has(duet.id)) continue;
      this.hyperDuets.add(duet.id);
      if (duet.id === 'celestial_bastion' && this.mode !== 'daily') {
        this.aegisCharges = Math.min(6, (this.aegisCharges || 0) + 1);
      }
      if (this.player) {
        this.rings.push({ x: this.player.x, y: this.player.y, r: 24, max: 275, life: .88, color: duet.color });
        this.rings.push({ x: this.player.x, y: this.player.y, r: 12, max: 195, life: .66, color: duet.accent });
        this.float(this.player.x, this.player.y - 52, `${duet.glyph} 双曜合璧 · ${duet.name}`, duet.color, true);
      }
      this.chord([523.25, 659.25, 783.99, 1046.5, 1318.5], .35, 'triangle', .035);
      this.cb.onEvent?.({ type: 'evolution', title: `双超武合璧 · ${duet.name}`, text: duet.summary });
    }
    if (!this.apotheosisActive && evaluateQuadHyperApotheosis(this.evolutions, this.hyperDuets)) {
      this.apotheosisActive = true;
      if (this.player) {
        this.rings.push({ x: this.player.x, y: this.player.y, r: 26, max: 330, life: .95, color: QUAD_HYPER_APOTHEOSIS.color });
        this.rings.push({ x: this.player.x, y: this.player.y, r: 14, max: 240, life: .75, color: QUAD_HYPER_APOTHEOSIS.accent });
        this.float(this.player.x, this.player.y - 58, `${QUAD_HYPER_APOTHEOSIS.glyph} ${QUAD_HYPER_APOTHEOSIS.name}`, QUAD_HYPER_APOTHEOSIS.color, true);
      }
      this.chord([523.25, 659.25, 783.99, 1046.5, 1567.98], .38, 'triangle', .036);
      this.cb.onEvent?.({ type: 'evolution', title: `四曜大满贯 · ${QUAD_HYPER_APOTHEOSIS.name}`, text: QUAD_HYPER_APOTHEOSIS.summary });
    }
    this.syncFamiliarSpirit(true);
  }

  /** 同步本命 3D 星灵的觉醒（神姬 Lv.1 / 经典英雄 Lv.6）与二阶神化状态（Lv.14 或达成任一双超武合璧）。 */
  syncFamiliarSpirit(announce = true) {
    if (this.mode === 'daily') {
      this.familiarActive = false;
      this.familiarAscended = false;
      return;
    }
    if (!this.familiarSpec) this.familiarSpec = getHeroFamiliarSpirit(this.characterId);
    const spec = this.familiarSpec;
    const nowActive = this.level >= (spec?.awakenLevel || 6);
    if (!this.familiarActive && nowActive) {
      this.familiarActive = true;
      if (announce && this.player) {
        this.rings.push({ x: this.player.x, y: this.player.y, r: 16, max: 190, life: .68, color: spec.color });
        this.float(this.player.x, this.player.y - 44, `${spec.glyph} 星灵伴飞 · ${spec.name}`, spec.color, true);
        this.cb.onEvent?.({ type: 'evolution', title: `本命星灵觉醒 · ${spec.name}`, text: `协同追射${spec.assistElementName}星弹，自动引爆「${spec.reactionName}」` });
      }
    }
    const nowAscended = Boolean(this.familiarActive && (this.level >= 14 || (this.hyperDuets && this.hyperDuets.size >= 1)));
    if (!this.familiarAscended && nowAscended) {
      this.familiarAscended = true;
      if (announce && this.player) {
        this.rings.push({ x: this.player.x, y: this.player.y, r: 20, max: 235, life: .78, color: spec.accent });
        this.float(this.player.x, this.player.y - 50, `${spec.glyph} 星灵神化 · ${spec.shortTag}`, spec.accent, true);
        this.cb.onEvent?.({ type: 'evolution', title: `本命星灵二阶神化 · ${spec.name}`, text: `晋升双连齐射形态，高频触发「${spec.reactionName}」与首领破幕` });
      }
    }
  }

  /** 触发「炽阳圣盾域」净界圣环波：清空周围普通敌弹、震退近身魔群并施加烈焰灼烧与跨系元素反应。 */
  triggerSolarAegisPulse() {
    if (!this.player) return;
    const p = this.player;
    const radius = 175;
    this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > radius);
    this.rings.push({ x: p.x, y: p.y, r: 24, max: radius, life: .48, color: '#64f0c8' });
    const dmg = 32 + this.level * 6.5;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = distance(e, p);
      if (d < radius) {
        if (!e.boss && !e.bossOrb && d > 1) {
          e.x += ((e.x - p.x) / d) * 28;
          e.y += ((e.y - p.y) / d) * 28;
        }
        this.hit(e, dmg, true, false);
        if (!e.dead && this.mode !== 'daily') {
          this.triggerElementalSymphonyReaction(e, 'flame', dmg);
          e.burnTimer = Math.max(e.burnTimer || 0, 2.0);
          e.burnDps = Math.max(e.burnDps || 0, dmg * .26);
        }
      }
    }
  }

  /** 按画布当前布局尺寸与设备像素比同步缓冲区分辨率及视野缩放系数。 */
  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.width = Math.max(280, r.width || this.canvas.clientWidth || 960);
    this.height = Math.max(240, r.height || this.canvas.clientHeight || 600);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * dpr); this.canvas.height = Math.round(this.height * dpr);
    this.dpr = dpr;
    this.zoom = clamp(Math.min(this.width / 740, this.height / 480), .62, 1.1);
    if (this.player) this.render();
  }

  /** requestAnimationFrame 主帧回调：钳制单帧时间步长至 40ms 并依次执行逻辑更新与画面渲染。 */
  frame(now) {
    if (this.destroyed) return;
    const dt = Math.max(0, Math.min(.04, (now - this.lastFrame) / 1000)); this.lastFrame = now;
    if (this.state === 'playing') {
      this.update(dt);
      if (!this.destroyed) this.render();
    }
    // 暂停、升级和结算保留最后一帧，暂停态停止 RAF，恢复时再重新排队，避免空转占用主线程与电量。
    if (!this.destroyed && this.state === 'playing') this.raf = requestAnimationFrame(t => this.frame(t));
  }

  /** 推进单步确定性无限星章战局模拟：绝不因时间结束，角色存活即持续演进新星章、新怪物、新圣物与新剧情。 */
  update(dt) {
    if (this.state !== 'playing' || !(dt > 0)) return;
    dt = Math.min(dt, .04);
    this.time += dt;
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - dt);
    this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
    if (this.xpBoostTimer > 0) this.xpBoostTimer = Math.max(0, this.xpBoostTimer - dt);
    if (this.frenzyTimer > 0) this.frenzyTimer = Math.max(0, this.frenzyTimer - dt);
    if (this.relicBladeTimer > 0) this.relicBladeTimer = Math.max(0, this.relicBladeTimer - dt);
    if (this.relicPlumeTimer > 0) this.relicPlumeTimer = Math.max(0, this.relicPlumeTimer - dt);
    if (this.relicDrumTimer > 0) this.relicDrumTimer = Math.max(0, this.relicDrumTimer - dt);
    if (this.relicDragonTimer > 0) this.relicDragonTimer = Math.max(0, this.relicDragonTimer - dt);
    if (this.celestialTimer > 0) {
      this.celestialTimer = Math.max(0, this.celestialTimer - dt);
      if (this.celestialTimer <= 0) this.celestialEvent = null;
    }
    if (this.stageWarpTimer > 0) this.stageWarpTimer = Math.max(0, this.stageWarpTimer - dt);
    if (this.comboTimer > 0) { this.comboTimer = Math.max(0, this.comboTimer - dt); if (this.comboTimer <= 0) this.combo = 0; }

    const p = this.player, u = this.upgrades;
    const biome = getWorldBiome(p.x, p.y);
    const biomeMonster = getBiomeMonsterProfile(biome.id);
    const biomeWonder = getBiomeScenicWonder(biome.id);
    if (this.mode !== 'daily' && biome.id !== this.currentBiomeId) {
      this.currentBiomeId = biome.id;
      const firstVisit = !this.visitedBiomes?.has(biome.id);
      this.visitedBiomes?.add(biome.id);
      if (firstVisit) this.handleBiomeFirstDiscovery(biome);
      this.cb.onEvent?.({
        type: firstVisit ? 'story' : 'biome',
        title: `${biome.name} · ${biomeWonder.name}`,
        text: `${biomeMonster.tierLabel} · ${biomeMonster.lineage}驻守（${biomeMonster.traitName}）· ${biome.shortBuff}`,
      });
    }

    // 无限星章推进：每 90 秒或击破新首领即跃迁至下一星章，绝不因时间到点终止战局
    const targetChapter = Math.max(this.chapter || 1, 1 + Math.floor(this.time / 90), 1 + (this.bosses || 0));
    if (targetChapter > (this.chapter || 1)) {
      this.advanceInfiniteChapter(targetChapter, biome.id);
    }

    if (this.mode !== 'daily') {
      this.celestialNextTimer = (this.celestialNextTimer ?? 42) - dt;
      if (this.celestialNextTimer <= 0 && !this.celestialEvent) {
        this.triggerCelestialPhenomenon();
        this.celestialNextTimer = 44 + (this.celestialRng ? this.celestialRng() : this.fxRng()) * 10;
      }
    }
    const activePhenomId = this.mode !== 'daily' && this.celestialEvent && this.celestialTimer > 0 ? this.celestialEvent.id : '';

    const resBranches = this.mode !== 'daily' && this.relicResonance ? this.relicResonance.branches : null;
    const chronoCdMul = resBranches && resBranches.chrono_tempest >= 1 ? 1.22 : 1;
    const tidalSigilCdMul = this.mode !== 'daily' && this.championSigils?.has('tidal_sovereign') ? 1.12 : 1;
    const dashTick = dt * (this.mode !== 'daily' && biome.id === 'harbor' ? 1.18 : 1) * chronoCdMul * tidalSigilCdMul;
    const skillTick = dt * (this.mode !== 'daily' && biome.id === 'observatory' ? 1.18 : 1) * chronoCdMul * tidalSigilCdMul;
    this.dashCooldown = Math.max(0, this.dashCooldown - (dashTick - dt));
    this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - (skillTick - dt));
    const biomeSpeedMul = this.mode !== 'daily' && biome.id === 'frost' ? 1.10 : 1;
    const plumeSpeedMul = this.relicPlumeTimer > 0 ? 1.28 : 1;
    const auroraResSpeedMul = resBranches && resBranches.aurora_sanctuary >= 1 ? 1.14 : 1;
    const biomeRegenBonus = (this.mode !== 'daily' && biome.id === 'emerald' ? .45 : 0) + (activePhenomId === 'aurora_tide' ? this.stats.maxHp * .022 : 0);
    const biomePickupBonus = (this.mode !== 'daily' && biome.id === 'necropolis' ? 45 : 0) + (activePhenomId === 'aurora_tide' ? 55 : 0);
    const biomeXpMul = this.mode !== 'daily' ? (biome.id === 'necropolis' ? 1.12 : biome.id === 'sanctuary' ? 1.06 : 1) : 1;

    p.invincible = Math.max(0, p.invincible - dt); p.dashTime = Math.max(0, p.dashTime - dt);
    if (this.mode !== 'daily') {
      if (p.dashTime > 0) {
        p.shockTimer = 0; p.drenchedTimer = 0; p.chillTimer = 0;
      } else {
        p.shockTimer = Math.max(0, (p.shockTimer || 0) - dt);
        p.drenchedTimer = Math.max(0, (p.drenchedTimer || 0) - dt);
        p.chillTimer = Math.max(0, (p.chillTimer || 0) - dt);
      }
      if ((p.burnTimer || 0) > 0) {
        p.burnTimer = Math.max(0, p.burnTimer - dt);
        p.burnTick = (p.burnTick || .48) - dt;
        if (p.burnTick <= 0) {
          p.burnTick = .48;
          if (p.invincible <= 0 && p.dashTime <= 0 && p.hp > 2) {
            p.hp = Math.max(1, p.hp - Math.min(3.2, (p.burnDps || 2.4) * .45));
            this.puff(p.x, p.y - 8, '#ff6b2b', 2, 42);
          }
        }
      }
    }
    if (Math.hypot(this.input.x, this.input.y) > .05) { this.lastDirection = { ...this.input }; if (this.input.x) p.facing = Math.sign(this.input.x); }
    const move = p.dashTime > 0 ? { x: p.dashX, y: p.dashY } : this.input;
    const elemMoveMul = (this.mode !== 'daily' && p.dashTime <= 0)
      ? ((p.shockTimer > 0 ? .89 : 1) * (p.drenchedTimer > 0 ? .87 : 1) * (p.chillTimer > 0 ? .85 : 1))
      : 1;
    const comboTier = this.mode !== 'daily' ? evaluateComboTempoTier(this.combo) : null;
    const expMilestone = this.mode !== 'daily' ? evaluateExpeditionMilestone(this.visitedBiomes) : null;
    const comboSpeedMul = comboTier ? comboTier.speedMul : 1;
    const expSpeedMul = expMilestone ? expMilestone.speedMul : 1;
    const shrineSpeedMul = this.mode !== 'daily' && this.visitedShrineKinds?.has('wealth') ? 1.06 : 1;
    const speed = this.stats.speed * biomeSpeedMul * plumeSpeedMul * auroraResSpeedMul * elemMoveMul * comboSpeedMul * expSpeedMul * shrineSpeedMul * (p.dashTime > 0 ? 4.4 : 1);
    p.x += move.x * speed * dt; p.y += move.y * speed * dt;
    const regenEffective = this.stats.regen * (this.evolutions.has('crimson') ? 2 : 1) + biomeRegenBonus;
    p.hp = Math.min(this.stats.maxHp, p.hp + regenEffective * dt);
    this.camera.x = mix(this.camera.x, p.x, Math.min(1, dt * 7)); this.camera.y = mix(this.camera.y, p.y, Math.min(1, dt * 7));

    // 超武「炽阳圣盾域」周期性净界圣环波
    const hasBastionDuet = Boolean(this.hyperDuets && this.hyperDuets.has('celestial_bastion'));
    const hasFrostfireDuet = Boolean(this.hyperDuets && this.hyperDuets.has('frostfire_eclipse'));
    const hasMaelstromDuet = Boolean(this.hyperDuets && this.hyperDuets.has('abyssal_maelstrom'));
    const hasTempestDuet = Boolean(this.hyperDuets && this.hyperDuets.has('tempest_judgment'));
    if (this.lastReaction && this.lastReaction.timer > 0) {
      this.lastReaction.timer = Math.max(0, this.lastReaction.timer - dt);
    }
    if (this.nexusInfusion && this.nexusInfusion.remaining > 0) {
      this.nexusInfusion.remaining = Math.max(0, this.nexusInfusion.remaining - dt);
      if (this.nexusInfusion.remaining <= 0) this.nexusInfusion = null;
    }
    if (this.apotheosisActive) {
      this.apotheosisTimer = (this.apotheosisTimer ?? 4.0) - dt;
      if (this.apotheosisTimer <= 0) {
        const apTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 480);
        if (apTargets.length) {
          const cycleElems = ['water', 'frost', 'thunder', 'flame'];
          const apDmg = (this.stats.damage * 1.95 + this.level * 6.5) * QUAD_HYPER_APOTHEOSIS.damageMul;
          for (let i = 0; i < 12; i++) {
            const a = this.time * 1.6 + (i / 12) * TAU;
            this.shots.push({
              x: p.x,
              y: p.y - 7,
              vx: Math.cos(a) * 620,
              vy: Math.sin(a) * 620,
              damage: apDmg,
              crit: true,
              starLance: i % 3 === 0,
              boneStorm: true,
              r: this.stats.shotSize * 1.32,
              life: .75,
              pierce: 5,
              hits: new Set(),
              angle: a,
              heroId: this.characterId,
              infusionElem: cycleElems[i % 4],
            });
          }
          this.rings.push({ x: p.x, y: p.y, r: 22, max: 210, life: .52, color: QUAD_HYPER_APOTHEOSIS.color });
          this.apotheosisTimer = QUAD_HYPER_APOTHEOSIS.cooldown;
        } else {
          this.apotheosisTimer = .4;
        }
      }
    }
    if (this.evolutions.has('aegis')) {
      this.aegisNovaTimer = (this.aegisNovaTimer ?? 4.2) - dt;
      if (this.aegisNovaTimer <= 0) {
        this.aegisNovaTimer = hasBastionDuet ? 3.35 : 4.5;
        this.triggerSolarAegisPulse();
      }
    }
    // 双超武合璧「天雷破晓圣裁」（雷霆共鸣 + 破晓贯星枪）：锁定强敌轰落天雷贯星圣枪并炸裂 4 道交叉感电雷弧
    if (hasTempestDuet) {
      this.tempestDuetTimer = (this.tempestDuetTimer ?? 3.0) - dt;
      if (this.tempestDuetTimer <= 0) {
        const nearFoes = this.enemies.filter(e => !e.dead && !e.goblin && distance(e, p) < 480).sort((a, b) => (b.boss - a.boss) || ((b.elite ? 1 : 0) - (a.elite ? 1 : 0)) || (distance(a, p) - distance(b, p)));
        if (nearFoes.length) {
          const prime = nearFoes[0];
          const pd = distance(prime, p) || 1;
          const lanceDmg = this.stats.damage * 2.95 + this.level * 9;
          this.shots.push({
            x: p.x,
            y: p.y - 7,
            vx: ((prime.x - p.x) / pd) * 760,
            vy: ((prime.y - p.y) / pd) * 760,
            damage: lanceDmg,
            crit: true,
            starLance: true,
            boneStorm: this.evolutions.has('bone'),
            r: this.stats.shotSize * 1.65,
            life: (this.stats.range * 1.45) / 760 + .22,
            pierce: 14,
            hits: new Set(),
            angle: Math.atan2(prime.y - p.y, prime.x - p.x),
            heroId: 'archon',
          });
          const arcTargets = this.enemies.filter(e => !e.dead && e.id !== prime.id && distance(e, prime) < 185).slice(0, 4);
          for (const at of arcTargets) {
            this.arcs.push({ ax: prime.x, ay: prime.y, bx: at.x, by: at.y, life: .26, offset: (this.fxRng() - .5) * 26 });
            this.hit(at, lanceDmg * .46, true, false);
            if (!at.dead && this.mode !== 'daily') {
              this.triggerElementalSymphonyReaction(at, 'thunder', lanceDmg * .46);
              at.shockTimer = Math.max(at.shockTimer || 0, 1.5);
            }
          }
          this.rings.push({ x: prime.x, y: prime.y, r: 14, max: 135, life: .44, color: '#ffe066' });
          this.tempestDuetTimer = 3.0;
        } else {
          this.tempestDuetTimer = .4;
        }
      }
    }
    // 超武「涅槃红莲域」（含双超武「冰火涅槃星冕」融星共振）
    if (this.evolutions.has('crimson')) {
      this.lotusPulseTimer = (this.lotusPulseTimer ?? 2.0) - dt;
      if (this.lotusPulseTimer <= 0) {
        this.lotusPulseTimer = 2.2;
        const lotusTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 165).sort((a, b) => distance(a, p) - distance(b, p)).slice(0, 5);
        if (lotusTargets.length) {
          this.rings.push({ x: p.x, y: p.y, r: 18, max: 165, life: .44, color: hasFrostfireDuet ? '#ff7aa2' : '#ff6b9d' });
          const lotusDmg = 24 + this.stats.maxHp * .14 + this.level * 4.5;
          for (const tgt of lotusTargets) {
            if (hasFrostfireDuet && this.mode !== 'daily') {
              tgt.chillTimer = Math.max(tgt.chillTimer || 0, 1.8);
              tgt.slow = Math.max(tgt.slow || 0, 1.6);
              tgt.slowFactor = Math.min(tgt.slowFactor || 1, .56);
              this.triggerElementalSymphonyReaction(tgt, 'flame', lotusDmg);
            }
            if (!tgt.dead) {
              this.hit(tgt, lotusDmg, true, false);
              if (!tgt.dead && this.mode !== 'daily') {
                tgt.burnTimer = Math.max(tgt.burnTimer || 0, 2.0);
                tgt.burnDps = Math.max(tgt.burnDps || 0, lotusDmg * .26);
              }
            }
            p.hp = Math.min(this.stats.maxHp, p.hp + 1.8);
          }
        }
      }
    }
    // 超武「星河引力涡」（含双超武「归墟万刃星涡」扩域旋刃）
    if (this.evolutions.has('galaxy')) {
      this.galaxyVortexTimer = (this.galaxyVortexTimer ?? 3.8) - dt;
      if (this.galaxyVortexTimer <= 0) {
        const anchorFoe = this.enemies.filter(e => !e.dead && !e.goblin && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p))[0];
        if (anchorFoe && (this.gravityWells || []).length < 2) {
          const wellR = hasMaelstromDuet ? 186 : 145;
          this.gravityWells.push({ x: anchorFoe.x, y: anchorFoe.y, r: wellR, age: 0, life: 3.0, maxLife: 3.0, tick: .1, maelstrom: hasMaelstromDuet });
          this.rings.push({ x: anchorFoe.x, y: anchorFoe.y, r: 16, max: wellR, life: .5, color: hasMaelstromDuet ? '#c084fc' : '#b892ff' });
          this.galaxyVortexTimer = 4.2;
        } else {
          this.galaxyVortexTimer = .45;
        }
      }
    }
    // 高阶星章星神遗物共鸣树Ⅱ阶主动神迹（天帝神兵剑气 / 太虚永劫神雷钟 / 创世涅槃甘露）
    if (resBranches) {
      if (resBranches.imperial_armory >= 2) {
        this.imperialSwordTimer = (this.imperialSwordTimer ?? 2.6) - dt;
        if (this.imperialSwordTimer <= 0) {
          const nearImp = this.enemies.filter(e => !e.dead && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p));
          if (nearImp.length) {
            const pantheonMul = this.relicResonance?.pantheon ? 1.24 : 1;
            for (let si = 0; si < 2; si++) {
              const sa = this.time * 3.1 + si * Math.PI;
              const ox = p.x + Math.cos(sa) * 32, oy = p.y + Math.sin(sa) * 22 - 8;
              const tgt = nearImp[si % nearImp.length];
              const dd = Math.hypot(tgt.x - ox, tgt.y - oy) || 1;
              this.petShots.push({ x: ox, y: oy, vx: (tgt.x - ox) / dd * 590, vy: (tgt.y - oy) / dd * 590, r: 8.2, damage: (this.stats.damage * 2.15 + this.level * 6) * pantheonMul, life: 1.4, targetId: tgt.id, dragon: true, imperial: true });
            }
            this.rings.push({ x: p.x, y: p.y, r: 16, max: 76, life: .32, color: '#ffd468' });
            this.imperialSwordTimer = 2.6;
          } else {
            this.imperialSwordTimer = .35;
          }
        }
      }
      if (resBranches.chrono_tempest >= 2) {
        this.chronoTempestTimer = (this.chronoTempestTimer ?? 3.2) - dt;
        if (this.chronoTempestTimer <= 0) {
          const stormTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 340).sort((a, b) => distance(a, p) - distance(b, p)).slice(0, 4);
          if (stormTargets.length) {
            const pantheonMul = this.relicResonance?.pantheon ? 1.24 : 1;
            const boltDmg = (this.stats.damage * 1.85 + this.level * 6) * pantheonMul;
            for (const tgt of stormTargets) {
              this.arcs.push({ ax: p.x, ay: p.y - 18, bx: tgt.x, by: tgt.y, life: .3, offset: (this.fxRng() - .5) * 26 });
              tgt.slow = Math.max(tgt.slow || 0, 2.0);
              tgt.slowFactor = Math.min(tgt.slowFactor || 1, .42);
              this.hit(tgt, boltDmg, true, false);
            }
            this.rings.push({ x: p.x, y: p.y, r: 18, max: 148, life: .4, color: '#7ee8ff' });
            this.chronoTempestTimer = 3.2;
          } else {
            this.chronoTempestTimer = .4;
          }
        }
      }
      if (resBranches.aurora_sanctuary >= 2) {
        this.auroraSanctuaryTimer = (this.auroraSanctuaryTimer ?? 5.5) - dt;
        if (this.auroraSanctuaryTimer <= 0) {
          this.auroraSanctuaryTimer = 5.5;
          const dewHeal = Math.max(6, Math.round(this.stats.maxHp * .06));
          p.hp = Math.min(this.stats.maxHp, p.hp + dewHeal);
          this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > 180);
          this.auroraAegisCounter = (this.auroraAegisCounter || 0) + 1;
          if (this.auroraAegisCounter % 2 === 0) {
            this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + 1);
          }
          this.rings.push({ x: p.x, y: p.y, r: 18, max: 180, life: .48, color: '#64f0c8' });
        }
      }
    }
    for (const gw of (this.gravityWells || [])) {
      gw.age += dt; gw.life -= dt; gw.tick -= dt;
      for (const e of this.enemies) {
        if (e.dead || e.goblin) continue;
        const gd = distance(e, gw);
        if (gd < gw.r && gd > 6 && !e.boss && !e.bossOrb) {
          const pull = 78 * (1 - gd / gw.r) * dt;
          e.x += ((gw.x - e.x) / gd) * pull;
          e.y += ((gw.y - e.y) / gd) * pull;
          e.slow = Math.max(e.slow || 0, .55);
          e.slowFactor = Math.min(e.slowFactor || 1, .62);
        }
      }
      if (gw.tick <= 0) {
        gw.tick = .45;
        const tickDmg = this.stats.damage * .65 + this.level * 3.2;
        for (const e of this.enemies) if (!e.dead && distance(e, gw) < gw.r) {
          this.hit(e, tickDmg, false, false);
          if (!e.dead && this.mode !== 'daily') {
            this.triggerElementalSymphonyReaction(e, 'psychic_shadow', tickDmg);
          }
        }
        if (gw.maelstrom) {
          for (let bi = 0; bi < 8; bi++) {
            const ba = gw.age * 3.4 + (bi / 8) * TAU;
            this.shots.push({
              x: gw.x,
              y: gw.y,
              vx: Math.cos(ba) * 480,
              vy: Math.sin(ba) * 480,
              damage: this.stats.damage * .88 + this.level * 3.5,
              crit: false,
              boneStorm: true,
              r: this.stats.shotSize * 1.12,
              life: .52,
              pierce: 3,
              hits: new Set(),
              angle: ba,
              heroId: this.characterId,
            });
          }
        }
      }
      if (gw.life <= 0 && !gw.collapsed) {
        gw.collapsed = true;
        this.rings.push({ x: gw.x, y: gw.y, r: 14, max: gw.r * 1.18, life: .52, color: '#d896ff' });
        const collapseDmg = this.stats.damage * 1.9 + this.level * 7.5;
        for (const e of this.enemies) if (!e.dead && distance(e, gw) < gw.r * 1.18) {
          if (gw.maelstrom && this.mode !== 'daily') {
            e.elemVulnTimer = Math.max(e.elemVulnTimer || 0, 3.2);
            this.triggerElementalSymphonyReaction(e, 'psychic_shadow', collapseDmg);
          }
          if (!e.dead) this.hit(e, collapseDmg, true, false);
        }
        for (const gem of this.gems) if (distance(gem, gw) < (gw.maelstrom ? 265 : 210)) gem.attracted = true;
      }
    }
    this.gravityWells = (this.gravityWells || []).filter(gw => !gw.collapsed && gw.life > 0);
    if (p.dashTime > 0 && !this.reducedMotion && this.fxRng() < .6) this.puff(p.x, p.y, COLORS.lilac, 1, 20);

    const wave = 1 + Math.floor(this.time / 30);
    if (wave !== this.wave) { this.wave = wave; this.cb.onEvent?.({ type: 'wave', text: getWaveAnnouncement(wave) }); }

    const covId = this.mode !== 'daily' && this.activeCovenant && this.activeCovenant.remaining > 0 ? this.activeCovenant.id : '';
    // 无尽模式增加普通波次频率，保留首领时刻、同屏上限与每日试炼随机序列。
    const waveTempo = this.mode === 'endless' ? 1.2 : 1;
    this.spawnTimer -= dt * waveTempo * (covId === 'crimson_hunt' ? 1.35 : 1);
    if (this.spawnTimer <= 0) {
      const group = 1 + Math.floor(this.time / 95) + Math.floor(Math.max(0, (this.chapter || 1) - 3) * .5);
      const maxCrowd = Math.min(200, 150 + Math.max(0, (this.chapter || 1) - 1) * 6);
      for (let n = 0; n < Math.min(group, 7); n++) if (this.enemies.length < maxCrowd) this.spawnEnemy();
      this.spawnTimer = Math.max(.38, 1.65 - this.time / 310);
    }

    // 所有模式均支持无限首领阶段（90s、180s、300s 之后每 105s 降临更高阶飞升首领）
    const bossAt = getBossArrivalTime(this.bossesSpawned + 1);
    if (this.time >= bossAt && !this.enemies.some(e => e.boss && !e.dead)) this.spawnBoss();

    if (this.mode !== 'daily') {
      this.perfectDodgeCd = Math.max(0, (this.perfectDodgeCd || 0) - dt);
      this.astralReflexTimer = Math.max(0, (this.astralReflexTimer || 0) - dt);
      for (const dw of (this.dashWakes || [])) {
        dw.life -= dt;
        dw.tick -= dt;
        if (dw.life > 0 && dw.tick <= 0) {
          dw.tick = .42;
          const wakeDmg = (this.stats.damage * .62 + this.level * 3.4) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
          const infElem = this.nexusInfusion && this.nexusInfusion.remaining > 0 ? this.nexusInfusion.element : '';
          for (const e of this.enemies) {
            if (e.dead) continue;
            const mx = (dw.x0 + dw.x1) * .5, my = (dw.y0 + dw.y1) * .5;
            const nearWake = distance(e, { x: dw.x0, y: dw.y0 }) < e.r + 30 || distance(e, { x: mx, y: my }) < e.r + 34 || distance(e, { x: dw.x1, y: dw.y1 }) < e.r + 32;
            if (!nearWake) continue;
            if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, wakeDmg, dw.element, false);
            if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, wakeDmg, dw.element, false);
            this.hit(e, wakeDmg, false, false);
            if (!e.dead) {
              this.triggerElementalSymphonyReaction(e, dw.element, wakeDmg);
              if (!e.dead) {
                if (dw.element === 'water') e.drenchedTimer = Math.max(e.drenchedTimer || 0, 1.6);
                else if (dw.element === 'frost') { e.chillTimer = Math.max(e.chillTimer || 0, 1.7); e.slow = Math.max(e.slow || 0, 1.4); e.slowFactor = Math.min(e.slowFactor || 1, .60); }
                else if (dw.element === 'thunder') e.shockTimer = Math.max(e.shockTimer || 0, 1.4);
                else if (dw.element === 'flame') { e.burnTimer = Math.max(e.burnTimer || 0, 1.9); e.burnDps = Math.max(e.burnDps || 0, wakeDmg * .26); }
                if (infElem && infElem !== dw.element) this.triggerElementalSymphonyReaction(e, infElem, wakeDmg * .85);
              }
            }
          }
        }
      }
      this.dashWakes = (this.dashWakes || []).filter(dw => dw.life > 0);
      for (let di = 0; di < (this.podDrones || []).length; di++) {
        const dr = this.podDrones[di];
        dr.age += dt;
        dr.life -= dt;
        dr.fireTimer -= dt;
        const orbitAng = this.time * 2.4 + (di / Math.max(1, this.podDrones.length)) * TAU;
        dr.x = p.x + Math.cos(orbitAng) * 44;
        dr.y = p.y + Math.sin(orbitAng) * 34;
        if (dr.life > 0 && dr.fireTimer <= 0) {
          const near = this.enemies.filter(e => !e.dead && distance(e, p) < 410).sort((a, b) => distance(a, p) - distance(b, p));
          if (near.length) {
            const tgt = near[di % near.length];
            const fam = this.familiarSpec || getHeroFamiliarSpirit(this.characterId);
            const heroEl = getHeroElementProfile(this.characterId);
            const useAssist = ((dr.shotsFired || 0) % 2) === 1;
            const boltElem = useAssist ? (fam?.assistElement || heroEl.id) : heroEl.id;
            const boltCol = useAssist ? (fam?.color || '#7ef9ff') : (heroEl.color || '#ffe278');
            const d = Math.hypot(tgt.x - dr.x, tgt.y - dr.y) || 1;
            const drDmg = (this.stats.damage * .72 + this.level * 4.2) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
            this.petShots.push({
              x: dr.x,
              y: dr.y,
              vx: (tgt.x - dr.x) / d * 525,
              vy: (tgt.y - dr.y) / d * 525,
              r: 5.8,
              damage: drDmg,
              life: 1.15,
              targetId: tgt.id,
              familiar: true,
              podDrone: true,
              element: boltElem,
              color: boltCol,
              accent: '#ffe278',
            });
            dr.shotsFired = (dr.shotsFired || 0) + 1;
            dr.fireTimer = .75;
          } else {
            dr.fireTimer = .25;
          }
        }
      }
      this.podDrones = (this.podDrones || []).filter(dr => dr.life > 0);
      if (this.shrineTrinityAwakened) {
        this.trinityPulseTimer = (this.trinityPulseTimer ?? 1.6) - dt;
        if (this.trinityPulseTimer <= 0) {
          const tNear = this.enemies.filter(e => !e.dead && distance(e, p) < 440).sort((a, b) => {
            const aW = ((a.boss && (a.wardHp || 0) > 0) || (a.champion && (a.championWardHp || 0) > 0)) ? 1 : 0;
            const bW = ((b.boss && (b.wardHp || 0) > 0) || (b.champion && (b.championWardHp || 0) > 0)) ? 1 : 0;
            if (bW !== aW) return bW - aW;
            return distance(a, p) - distance(b, p);
          });
          if (tNear.length) {
            const tCycle = [
              { elem: 'thunder', col: '#ffb84d', acc: '#fde047' },
              { elem: 'ki_beam', col: '#6ef2c5', acc: '#bae6fd' },
              { elem: 'water', col: '#7ad8ff', acc: '#ffe278' },
            ];
            const idx = (this.trinityShotsFired || 0) % 3;
            const spec = tCycle[idx];
            const satAng = this.time * 2.0 + (idx / 3) * TAU;
            const sx = p.x + Math.cos(satAng) * 36;
            const sy = p.y + Math.sin(satAng) * 28;
            const tgt = tNear[0];
            const td = Math.hypot(tgt.x - sx, tgt.y - sy) || 1;
            const lanceDmg = (this.stats.damage * 1.15 + this.level * 5.2) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
            this.petShots.push({
              x: sx,
              y: sy,
              vx: (tgt.x - sx) / td * 545,
              vy: (tgt.y - sy) / td * 545,
              r: 6.4,
              damage: lanceDmg,
              life: 1.25,
              targetId: tgt.id,
              familiar: true,
              trinityLance: true,
              element: spec.elem,
              color: spec.col,
              accent: spec.acc,
            });
            this.trinityShotsFired = (this.trinityShotsFired || 0) + 1;
            this.trinityPulseTimer = ASTRAL_SHRINE_TRINITY.satelliteInterval;
          } else {
            this.trinityPulseTimer = .35;
          }
        }
      }
    }
    const shrineFireMul = (this.mode !== 'daily' && this.visitedShrineKinds?.has('frenzy') ? 1.06 : 1)
      * (this.mode !== 'daily' && this.shrineTrinityAwakened ? ASTRAL_SHRINE_TRINITY.fireRateMul : 1)
      * (this.mode !== 'daily' && this.championSigils?.has('thunder_sovereign') ? 1.10 : 1);
    const fireTempoMul = (this.mode !== 'daily' && (this.astralReflexTimer || 0) > 0 ? 1.20 : 1) * (comboTier ? comboTier.fireRateMul : 1) * shrineFireMul;
    this.fireTimer -= dt * fireTempoMul;
    if (this.fireTimer <= 0) this.fire();
    this.lightningTimer -= dt;
    if (u.lightning && this.lightningTimer <= 0) {
      this.lightning();
      const archonMul = this.characterId === 'archon' ? .78 : 1;
      this.lightningTimer = Math.max(.9, 3.7 - u.lightning * .45) * (this.evolutions.has('lightning') ? .65 : 1) * archonMul;
    }

    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt); e.slow = Math.max(0, e.slow - dt); e.orbitHit = Math.max(0, (e.orbitHit || 0) - dt);
      if (this.mode !== 'daily') {
        e.shockTimer = Math.max(0, (e.shockTimer || 0) - dt);
        e.drenchedTimer = Math.max(0, (e.drenchedTimer || 0) - dt);
        e.chillTimer = Math.max(0, (e.chillTimer || 0) - dt);
        e.windMarkTimer = Math.max(0, (e.windMarkTimer || 0) - dt);
        e.elemVulnTimer = Math.max(0, (e.elemVulnTimer || 0) - dt);
        e.reactionCd = Math.max(0, (e.reactionCd || 0) - dt);
        if ((e.burnTimer || 0) > 0) {
          e.burnTimer = Math.max(0, e.burnTimer - dt);
          e.burnTick = (e.burnTick || .45) - dt;
          if (e.burnTick <= 0) {
            e.burnTick = .45;
            this.puff(e.x, e.y, '#ff6b2b', 2, 46);
            this.hit(e, Math.max(2, (e.burnDps || 4) * .45), false, false);
            if (e.dead) continue;
          }
        }
      }
      e.age += dt;
      if (e.bossOrb) {
        const parent = this.enemies.find(b => !b.dead && b.boss && b.id === e.parentBossId);
        if (!parent) { e.dead = true; continue; }
        const orbSpan = TAU / Math.max(1, e.orbTotal || 3);
        const orbAng = e.age * 1.85 + (e.orbIndex || 0) * orbSpan;
        e.x = parent.x + Math.cos(orbAng) * 78;
        e.y = parent.y + Math.sin(orbAng) * 78;
        e.attack -= dt;
        if (e.attack <= 0) {
          this.enemyBullet(e, Math.cos(orbAng), Math.sin(orbAng), 152, { prism: true });
          e.attack = 3.2;
        }
        if (u.orbit && e.orbitHit <= 0) {
          const orbit = getPlayerOrbitState(this.time, u.orbit, this.evolutions.has('orbit'), hasBastionDuet);
          for (let n = 0; n < u.orbit; n++) {
            const oa = orbit.angle + n / orbit.count * TAU, rad = orbit.radius;
            if (Math.hypot(e.x - p.x - Math.cos(oa) * rad, e.y - p.y - Math.sin(oa) * rad) < e.r + 12) {
              e.orbitHit = .34; this.hit(e, (9 + u.orbit * 5) * (this.evolutions.has('orbit') ? 1.4 : 1)); break;
            }
          }
        }
        continue;
      }
      const d = distance(e, p) || 1, nx = (p.x - e.x) / d, ny = (p.y - e.y) / d;
      const attackTick = dt * (e.biomeTrait === 'clockwork' ? 1.18 : 1);
      if (e.biomeTrait === 'regen' && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * .028 * dt);
      }
      let traitSpeedMul = 1;
      if (e.biomeTrait === 'ember_rage' && e.hp < e.maxHp * .55) traitSpeedMul = 1.26;
      else if (e.biomeTrait === 'surge') traitSpeedMul = 1 + .20 * Math.max(0, Math.sin(e.age * 3.2 + e.id));

      const covSpeedMul = covId === 'crimson_hunt' && !e.bossOrb ? 1.16 : 1;
      let vx = nx, vy = ny, eSpeed = e.speed * traitSpeedMul * covSpeedMul * (e.slow > 0 ? e.slowFactor : 1);
      if (e.goblin) {
        e.life -= dt;
        if (e.life <= 0) { e.dead = true; this.puff(e.x, e.y, '#ffd86b', 10, 85); continue; }
        if (d < 255) { vx = -nx * .78 - ny * .62; vy = -ny * .78 + nx * .62; }
        else { vx = -ny * .85; vy = nx * .85; }
        if (!this.reducedMotion && this.fxRng() < .25) this.puff(e.x, e.y, '#ffe268', 1, 28);
      } else if (e.kind === 'bat') {
        vx += Math.sin(e.age * 4 + e.id) * .3; vy += Math.cos(e.age * 4 + e.id) * .3;
      } else if (e.kind === 'mage') {
        if (d < 245) { vx = -nx * .5; vy = -ny * .5; } else if (d < 340) { vx = -ny * .5; vy = nx * .5; }
        e.attack -= attackTick;
        if (e.attack < .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) { this.enemyBullet(e, nx, ny, 175); e.attack = 3.4; e.telegraph = 0; }
      } else if (e.kind === 'charger') {
        e.attack -= attackTick;
        if (e.attack <= .65 && e.attack > 0) { eSpeed = 0; e.telegraph = .65; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.38) { vx = e.aimX; vy = e.aimY; eSpeed = 380; e.telegraph = 0; }
        if (e.attack <= -.38) e.attack = 3.3;
      } else if (e.kind === 'sentinel') {
        // 星铠重盾卫：正面举盾推进，周期性顿盾蓄力释放金色震波与十字星弹
        e.shieldX = nx; e.shieldY = ny;
        e.attack -= attackTick;
        if (e.attack <= .7 && e.attack > 0) { eSpeed *= .25; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          this.rings.push({ x: e.x, y: e.y, r: 10, max: 96, life: .45, color: '#52b8ff' });
          if (d < 96 && p.dashTime <= 0) this.hurt(e.damage * .85);
          if (e.elite || (this.chapter || 1) >= 3) {
            this.enemyBullet(e, nx, ny, 165);
          }
          e.attack = 3.8; e.telegraph = 0;
        }
      } else if (e.kind === 'wraith') {
        // 裂空星镰灵：双镰蛇形游走 + 高速折跃突刺
        vx += -ny * Math.sin(e.age * 5.2 + e.id) * .55;
        vy += nx * Math.sin(e.age * 5.2 + e.id) * .55;
        e.attack -= attackTick;
        if (e.attack <= .48 && e.attack > 0) { eSpeed *= .2; e.telegraph = e.attack; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.30) {
          vx = e.aimX || nx; vy = e.aimY || ny; eSpeed = 350; e.telegraph = 0;
          if (!this.reducedMotion && this.fxRng() < .45) this.puff(e.x, e.y, '#e854b8', 1, 35);
        }
        if (e.attack <= -.30) e.attack = 2.9;
      } else if (e.kind === 'prism') {
        // 棱镜星核兽：保持中距离浑天环绕，蓄力发射三棱扇面星芒弹幕
        if (d < 210) { vx = -nx * .45 - ny * .55; vy = -ny * .45 + nx * .55; }
        else if (d < 320) { vx = -ny * .72; vy = nx * .72; }
        e.attack -= attackTick;
        if (e.attack <= .6 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const spread of [-0.24, 0, 0.24]) {
            this.enemyBullet(e, Math.cos(baseAng + spread), Math.sin(baseAng + spread), 192);
          }
          e.attack = 3.5; e.telegraph = 0;
        }
      } else if (e.kind === 'valkyrie') {
        // 星焰羽刃姬：振翼弧形滑翔，蓄力齐射左右双道回旋炽羽星刃弹
        const glide = Math.sin(e.age * 3.8 + e.id) * .72;
        vx = nx * .62 - ny * glide;
        vy = ny * .62 + nx * glide;
        e.attack -= attackTick;
        if (e.attack <= .55 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          this.enemyBullet(e, Math.cos(baseAng - .34), Math.sin(baseAng - .34), 208, { feather: true, curve: 1.35 });
          this.enemyBullet(e, Math.cos(baseAng + .34), Math.sin(baseAng + .34), 208, { feather: true, curve: -1.35 });
          e.attack = 3.1; e.telegraph = 0;
        }
      } else if (e.kind === 'colossus') {
        // 星岩巨像兵：三盾重装推进，周期性释放紫金引力震波与四向裂石弹
        e.attack -= attackTick;
        if (e.attack <= .75 && e.attack > 0) { eSpeed *= .22; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          this.rings.push({ x: e.x, y: e.y, r: 12, max: 112, life: .52, color: '#a68cff' });
          if (d < 112 && p.dashTime <= 0) this.hurt(e.damage * .9);
          const baseAng = Math.atan2(ny, nx);
          for (let ci = 0; ci < 4; ci++) {
            const ca = baseAng + (ci / 4) * TAU;
            this.enemyBullet(e, Math.cos(ca), Math.sin(ca), 158);
          }
          e.attack = 4.1; e.telegraph = 0;
        }
      } else if (e.kind === 'leviathan') {
        // 虚空星鲲灵：优雅正弦潮汐巡游，吐出三颗微弱追踪的暗潮漩涡星泡
        const waveGlide = Math.cos(e.age * 2.6 + e.id) * .82;
        if (d < 195) { vx = -nx * .35 - ny * .75; vy = -ny * .35 + nx * .75; }
        else { vx = nx * .56 - ny * waveGlide; vy = ny * .56 + nx * waveGlide; }
        e.attack -= attackTick;
        if (e.attack <= .65 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.32, 0, 0.32]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 138, { vortex: true, r: 7.5, life: 5.5 });
          }
          e.attack = 3.9; e.telegraph = 0;
        }
      } else if (e.kind === 'pikamouse') {
        // 雷灯萤：腹灯蓄电后直射雷弹，折线靠近时维持原有摆幅。
        vx += -ny * Math.sin(e.age * 7.2 + e.id) * .48;
        vy += nx * Math.sin(e.age * 7.2 + e.id) * .48;
        e.attack -= attackTick;
        if (e.attack <= .45 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 198, { spark: true, r: 6.2 });
          e.attack = 3.2; e.telegraph = 0;
        }
      } else if (e.kind === 'snowking') {
        // 霜铃水母：近身退开并抛出一枚冻缓冰球。
        if (d < 165) { vx = -nx * .3; vy = -ny * .3; }
        e.attack -= attackTick;
        if (e.attack <= .55 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 168, { snowball: true, r: 7.4 });
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'tmallcat') {
        // 墨彩飞蛾：蓄势后投出单枚墨粉爆团。
        e.attack -= attackTick;
        if (e.attack <= .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 178, { parcel: true, r: 7.0 });
          e.attack = 3.3; e.telegraph = 0;
        }
      } else if (e.kind === 'jddog') {
        // 驿星梭：减速对准目标，再沿锁向进行短程冲撞。
        e.attack -= attackTick;
        if (e.attack <= .52 && e.attack > 0) { eSpeed *= .18; e.telegraph = e.attack; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.32) { vx = e.aimX || nx; vy = e.aimY || ny; eSpeed = 335; e.telegraph = 0; }
        if (e.attack <= -.32) e.attack = 3.1;
      } else if (e.kind === 'squirturtle') {
        // 泡泡壶鱼：侧向滑行，向左右角各喷一枚水泡。
        vx += -ny * Math.cos(e.age * 4.2 + e.id) * .42;
        vy += nx * Math.cos(e.age * 4.2 + e.id) * .42;
        e.attack -= attackTick;
        if (e.attack <= .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.18, 0.18]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 172, { bubble: true, r: 6.8 });
          }
          e.attack = 3.3; e.telegraph = 0;
        }
      } else if (e.kind === 'foxspirit') {
        // 夜纱蝶：近身横移，鳞翼弹轻微追踪目标。
        if (d < 185) { vx = -ny * .65; vy = nx * .65; }
        e.attack -= attackTick;
        if (e.attack <= .55 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 148, { vortex: true, redThread: true, r: 6.8, life: 4.8 });
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'monkeyking') {
        // 引雷铜蜂：切线移动并压出高速风旋。
        e.attack -= attackTick;
        if (e.attack <= .52 && e.attack > 0) { eSpeed *= .35; e.telegraph = e.attack; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.26) {
          vx = e.aimX || nx; vy = e.aimY || ny; eSpeed = 320; e.telegraph = 0;
        }
        if (e.attack <= -.26) {
          this.rings.push({ x: e.x, y: e.y, r: 10, max: 88, life: .38, color: '#ffb703' });
          if (d < 88 && p.dashTime <= 0) {
            const previousHp = p.hp;
            this.hurt(e.damage * .82);
            if (p.hp > 0 && p.hp < previousHp && this.mode !== 'daily') this.floatStarportSkill(e.kind, 'thunder');
          }
          this.enemyBullet(e, nx, ny, 195, { spark: true, r: 6.5 });
          e.attack = 3.3;
        }
      } else if (e.kind === 'leafninja') {
        // 旋光纸鸢：减速对准后直线冲撞，结束时散出余波。
        vx += -ny * .38; vy += nx * .38;
        e.attack -= attackTick;
        if (e.attack <= .48 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 232, { rasengan: true, r: 7.4 });
          e.attack = 3.1; e.telegraph = 0;
        }
      } else if (e.kind === 'charwyvern') {
        // 熔灯蝠：减速蓄势，在扇面内散出三枚棱刺。
        const soar = Math.sin(e.age * 3.4 + e.id) * .58;
        vx = nx * .58 - ny * soar; vy = ny * .58 + nx * soar;
        e.attack -= attackTick;
        if (e.attack <= .58 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.26, 0, 0.26]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 196, { fireball: true, r: 7.2 });
          }
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'gengarghost') {
        // 幽光海葵：依靠横向摆动绕近，从两侧释放蓝芯余烬。
        e.attack -= attackTick;
        if (e.attack <= .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          if (d > 120 && d < 360) {
            e.x += (-ny * (e.id % 2 ? 1 : -1)) * 54 + nx * 36;
            e.y += (nx * (e.id % 2 ? 1 : -1)) * 54 + ny * 36;
            if (!this.reducedMotion) this.puff(e.x, e.y, '#8338ec', 5, 65);
          }
          const nd = distance(e, p) || 1;
          this.enemyBullet(e, (p.x - e.x) / nd, (p.y - e.y) / nd, 186, { shadowOrb: true, r: 7.4 });
          e.attack = 3.5; e.telegraph = 0;
        }
      } else if (e.kind === 'bullking') {
        // 鼓风鲸：横移换位后按新的方向瞄准，两路齐射冰波。
        e.attack -= attackTick;
        if (e.attack <= .65 && e.attack > 0) { eSpeed *= .25; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          this.enemyBullet(e, Math.cos(baseAng - .30), Math.sin(baseAng - .30), 202, { feather: true, windFan: true, curve: 1.1 });
          this.enemyBullet(e, Math.cos(baseAng + .30), Math.sin(baseAng + .30), 202, { feather: true, windFan: true, curve: -1.1 });
          e.attack = 3.6; e.telegraph = 0;
        }
      } else if (e.kind === 'psychicmew') {
        // 镜蝶：蛇行游近，蓄满额光后向扇面射出三道光矢。
        if (d < 205) { vx = -nx * .38 - ny * .66; vy = -ny * .38 + nx * .66; }
        e.attack -= attackTick;
        if (e.attack <= .6 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          for (let qi = 0; qi < 4; qi++) {
            const qa = Math.PI * .25 + (qi / 4) * TAU;
            this.enemyBullet(e, Math.cos(qa), Math.sin(qa), 192, { prism: true, psychic: true, r: 7.0 });
          }
          e.attack = 3.5; e.telegraph = 0;
        }
      } else if (e.kind === 'strawpirate') {
        // 弹簧寄居蟹：压簧减速，释放直线钳形冲击。
        e.attack -= attackTick;
        if (e.attack <= .52 && e.attack > 0) { eSpeed *= .32; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 224, { gumPunch: true, r: 7.2 });
          e.attack = 3.1; e.telegraph = 0;
        }
      } else if (e.kind === 'reindeerdoc') {
        // 潮汐花螺：先直线突进，随后震出雷圈和雷弹。
        if (d < 175) { vx = -ny * .62; vy = nx * .62; }
        e.attack -= attackTick;
        if (e.attack <= .48 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.22, 0.22]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 182, { sakuraPuff: true, r: 6.4 });
          }
          e.attack = 3.2; e.telegraph = 0;
        }
      } else if (e.kind === 'ggbondpig') {
        // 糖晶蜗牛：晶片沿弧线回旋，近身会激起碎晶震圈。
        e.attack -= attackTick;
        if (e.attack <= .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 186, { lollipop: true, curve: .85, r: 7.0 });
          if (d < 105) {
            this.rings.push({ x: e.x, y: e.y, r: 10, max: 78, life: .34, color: '#ff4d8d' });
            if (d < 78 && p.dashTime <= 0) {
              const previousHp = p.hp;
              this.hurt(e.damage * .75);
              if (p.hp > 0 && p.hp < previousHp && this.mode !== 'daily') this.floatStarportSkill(e.kind, 'whimsy_burst');
            }
          }
          e.attack = 3.2; e.telegraph = 0;
        }
      } else if (e.kind === 'superqiang') {
        // 陨铁拳蟹：在滑翔中朝正前方和两侧各释放一枚熔火。
        e.attack -= attackTick;
        if (e.attack <= .56 && e.attack > 0) { eSpeed *= .2; e.telegraph = e.attack; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.34) { vx = e.aimX || nx; vy = e.aimY || ny; eSpeed = 338; e.telegraph = 0; }
        if (e.attack <= -.34) {
          this.rings.push({ x: e.x, y: e.y, r: 12, max: 84, life: .36, color: '#4361ee' });
          e.attack = 3.2;
        }
      } else if (e.kind === 'totorospirit') {
        // 风帆鳐：帆翼鼓动加速，向前抛出一团旋风。
        eSpeed *= .85 + Math.abs(Math.sin(e.age * 3.8)) * .38;
        e.attack -= attackTick;
        if (e.attack <= .54 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 172, { acorn: true, r: 7.4 });
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'sootsprite') {
        // 砂糖海星：横跳靠近，以单发砂糖星弹攻击。
        vx += -ny * Math.sin(e.age * 6.8 + e.id) * .52;
        vy += nx * Math.sin(e.age * 6.8 + e.id) * .52;
        e.attack -= attackTick;
        if (e.attack <= .42 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 186, { konpeito: true, r: 5.8 });
          e.attack = 3.3; e.telegraph = 0;
        }
      } else if (e.kind === 'nofaceghost') {
        // 暮纱水母：中距侧移切角，再沿换位后的方向射出暗泡。
        e.attack -= attackTick;
        if (e.attack <= .56 && e.attack > 0) { eSpeed *= .45; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.26, 0, 0.26]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 176, { goldNugget: true, r: 6.8 });
          }
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'calciferflame') {
        // 炉心蜗牛：减速聚光后直射高速光弹。
        const zig = Math.sin(e.age * 7.2 + e.id) * .72;
        vx += -ny * zig; vy += nx * zig;
        e.attack -= attackTick;
        if (e.attack <= .46 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.17, 0.17]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 204, { calciferEmber: true, r: 6.4 });
          }
          e.attack = 3.0; e.telegraph = 0;
        }
      } else if (e.kind === 'saiyangoku') {
        // 曜金日晷：绕行移动，聚拢双棱后直射折光束。
        if (d < 170) { vx = -ny * .58; vy = nx * .58; }
        e.attack -= attackTick;
        if (e.attack <= .62 && e.attack > 0) { eSpeed *= .22; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          this.rings.push({ x: e.x, y: e.y, r: 8, max: 62, life: .28, color: '#facc15' });
          this.enemyBullet(e, nx, ny, 246, { kameWave: true, r: 8.2 });
          e.attack = 3.2; e.telegraph = 0;
        }
      } else if (e.kind === 'ultrahero') {
        // 双棱灯塔：短暂停步，在两侧各放出一道向外弯曲的气流刃。
        if (d < 190) { vx = -nx * .3 + -ny * .55; vy = -ny * .3 + nx * .55; }
        e.attack -= attackTick;
        if (e.attack <= .58 && e.attack > 0) { eSpeed *= .25; e.telegraph = e.attack; }
        if (e.attack <= 0) {
          this.enemyBullet(e, nx, ny, 238, { spaciumRay: true, r: 7.8 });
          e.attack = 3.3; e.telegraph = 0;
        }
      } else if (e.kind === 'baltanclaw') {
        // 冰钳蟹：以场地坐标为基准，向四个固定斜角释放镜片。
        e.attack -= attackTick;
        if (e.attack <= .54 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const sideSign = (e.id % 2 === 0 ? 1 : -1);
          this.rings.push({ x: e.x, y: e.y, r: 8, max: 46, life: .28, color: '#3a86ff' });
          e.x += -ny * sideSign * 64;
          e.y += nx * sideSign * 64;
          const ndx = p.x - e.x, ndy = p.y - e.y;
          const baseAng = Math.atan2(ndy, ndx);
          for (const sp of [-0.20, 0.20]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 212, { clawBeam: true, r: 7.0 });
          }
          e.attack = 3.4; e.telegraph = 0;
        }
      } else if (e.kind === 'dragonkoron') {
        // 星轨鳗：undefined
        const coil = Math.sin(e.age * 3.6 + e.id) * .64;
        vx = nx * .58 - ny * coil;
        vy = ny * .58 + nx * coil;
        e.attack -= attackTick;
        if (e.attack <= .64 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const baseAng = Math.atan2(ny, nx);
          for (const sp of [-0.28, 0, 0.28]) {
            this.enemyBullet(e, Math.cos(baseAng + sp), Math.sin(baseAng + sp), 198, { dragonBall: true, r: 7.6 });
          }
          e.attack = 3.5; e.telegraph = 0;
        }
      }

      if (e.boss) {
        if ((e.vulnerableTimer || 0) > 0) e.vulnerableTimer = Math.max(0, e.vulnerableTimer - dt);
        e.orbShieldActive = this.enemies.some(o => !o.dead && o.bossOrb && o.parentBossId === e.id);
        e.attack -= dt;
        if (e.attack <= .8 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const count = 8 + Math.min(e.stage, 6) * 2 + (e.enraged ? 4 : 0);
          for (let n = 0; n < count; n++) {
            const a = n / count * TAU + e.age * .18;
            this.enemyBullet(e, Math.cos(a), Math.sin(a), 115 + Math.min(e.stage, 8) * 9 + (e.enraged ? 16 : 0));
          }
          if (e.stage >= 4) {
            const inner = 6 + (e.stage % 3) * 2 + (e.enraged ? 2 : 0);
            for (let k = 0; k < inner; k++) {
              const a2 = -e.age * .35 + (k / inner) * TAU;
              this.enemyBullet(e, Math.cos(a2), Math.sin(a2), 165 + Math.min(e.stage, 8) * 7 + (e.enraged ? 14 : 0));
            }
          }
          e.attack = Math.max(2.1, (4.6 - Math.min(e.stage, 6) * .3) * (e.enraged ? .86 : 1)); e.telegraph = 0;
        }
        // 第 4+ 阶飞升首领四大专属血脉绝技调度
        if (e.stage >= 4 && (e.vulnerableTimer || 0) <= 0) {
          e.specialTimer = (e.specialTimer ?? 3.4) - dt;
          if (e.specialTimer <= 0) {
            this.castBossSignatureSkill(e, nx, ny);
            e.specialTimer = Math.max(5.2, 7.2 - Math.min(e.stage - 4, 5) * .32);
          }
        }
      }

      e.x += vx * eSpeed * dt; e.y += vy * eSpeed * dt;
      if (!e.goblin && d < e.r + p.r && p.dashTime <= 0) {
        const prevInv = p.invincible;
        this.hurt(e.damage);
        if (prevInv <= 0 && this.mode !== 'daily') {
          const rush = e.attack <= 0 && STARPORT_RUSHERS.has(e.kind);
          this.applyEnemyElementalReaction(e.element || getEnemyElementProfile(e.kind).id, nx, ny, e.damage, rush ? e.kind : '');
        }
        e.x -= nx * 5; e.y -= ny * 5;
      }
      if (d > Math.max(this.width, this.height) / this.zoom + 500 && !e.boss && !e.goblin) {
        const a = this.spawnRng() * TAU, r = this.spawnRadius(a); e.x = p.x + Math.cos(a) * r; e.y = p.y + Math.sin(a) * r;
      }
      if (u.orbit && e.orbitHit <= 0) {
        const orbit = getPlayerOrbitState(this.time, u.orbit, this.evolutions.has('orbit'), hasBastionDuet);
        for (let n = 0; n < u.orbit; n++) {
          const a = orbit.angle + n / orbit.count * TAU, rad = orbit.radius;
          if (Math.hypot(e.x - p.x - Math.cos(a) * rad, e.y - p.y - Math.sin(a) * rad) < e.r + 12) {
            const orbDmg = (9 + u.orbit * 5) * (this.evolutions.has('orbit') ? 1.4 : 1);
            e.orbitHit = hasBastionDuet ? .30 : .38;
            this.hit(e, orbDmg);
            if (!e.dead && hasBastionDuet && this.mode !== 'daily') {
              this.triggerElementalSymphonyReaction(e, 'flame', orbDmg);
              e.burnTimer = Math.max(e.burnTimer || 0, 1.8);
              e.burnDps = Math.max(e.burnDps || 0, orbDmg * .25);
            }
            break;
          }
        }
      }
    }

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
          b.hits.add(e.id);
          let dealt = b.damage;
          const shotHeroId = b.heroId || this.characterId;
          const heroElem = this.mode !== 'daily' ? getHeroElementProfile(shotHeroId) : null;
          if (heroElem?.id === 'frost' && (e.chillTimer || 0) > 0) dealt *= 1.15;
          if (e.kind === 'sentinel' && !b.crit && typeof e.shieldX === 'number') {
            const bLen = Math.hypot(b.vx, b.vy) || 1;
            const dot = (-b.vx / bLen) * e.shieldX + (-b.vy / bLen) * e.shieldY;
            if (dot > .35) dealt *= .72;
          }
          if (e.boss && (e.wardHp || 0) > 0 && heroElem) {
            this.damageBossElementalWard(e, dealt, heroElem.id, false);
          }
          if ((e.championWardHp || 0) > 0 && heroElem) {
            this.damageChampionWard(e, dealt, heroElem.id, false);
          }
          this.hit(e, dealt, b.crit);
          if (heroElem && !e.dead) {
            if (!b.frostShard) this.triggerElementalSymphonyReaction(e, heroElem.id, dealt);
            if (!e.dead) this.applyHeroElementalReaction(e, b, dealt, heroElem);
          }
          if (b.infusionElem && !e.dead && this.mode !== 'daily') {
            const wardMul = b.turretBolt ? 1.75 : .75;
            if (e.boss && (e.wardHp || 0) > 0) {
              this.damageBossElementalWard(e, dealt * wardMul, b.infusionElem, false);
            }
            if ((e.championWardHp || 0) > 0) {
              this.damageChampionWard(e, dealt * wardMul, b.infusionElem, false);
            }
            if (!e.dead && (b.turretBolt || b.infusionElem !== heroElem?.id)) {
              this.triggerElementalSymphonyReaction(e, b.infusionElem, dealt * (b.turretBolt ? 1.0 : .85));
              if (!e.dead) this.applyHeroElementalReaction(e, b, dealt * .45, getElementDamageProfile(b.infusionElem));
            }
          }
          if (!e.dead && (u.freeze || (this.mode !== 'daily' && biome.id === 'frost'))) {
            const freezeDur = .9 + u.freeze * .35;
            if (this.mode !== 'daily' && heroElem?.id !== 'frost' && !b.frostShard) {
              this.triggerElementalSymphonyReaction(e, 'frost', dealt * .75);
            }
            if (!e.dead) {
              e.chillTimer = Math.max(e.chillTimer || 0, freezeDur);
              e.slow = Math.max(e.slow || 0, freezeDur);
              e.slowFactor = Math.min(e.slowFactor || 1, Math.max(.4, .82 - Math.max(1, u.freeze) * .09));
            }
          }
          if (--b.pierce < 0) b.life = 0;
        }
      }
    }
    const enemyShotTimeScale = (activePhenomId === 'chrono_eclipse' ? .65 : 1) * (covId === 'void_singularity' ? 1.18 : 1);
    for (const b of this.enemyShots) {
      if (b.curve) {
        const turn = b.curve * dt * enemyShotTimeScale;
        const cs = Math.cos(turn), sn = Math.sin(turn);
        const nvx = b.vx * cs - b.vy * sn, nvy = b.vx * sn + b.vy * cs;
        b.vx = nvx; b.vy = nvy;
      } else if (b.vortex) {
        const spd = Math.hypot(b.vx, b.vy) || 138;
        const distP = distance(b, p) || 1;
        b.vx = mix(b.vx, ((p.x - b.x) / distP) * spd, Math.min(1, dt * 1.35));
        b.vy = mix(b.vy, ((p.y - b.y) / distP) * spd, Math.min(1, dt * 1.35));
      }
      b.x += b.vx * dt * enemyShotTimeScale;
      b.y += b.vy * dt * enemyShotTimeScale;
      b.life -= dt;
      const distBP = distance(b, p);
      if (this.mode !== 'daily' && p.dashTime > 0 && (this.perfectDodgeCd || 0) <= 0 && distBP < b.r + p.r + 18) {
        this.triggerPerfectDodgeCounter(b);
        if (b.life <= 0) continue;
      }
      if (distBP < b.r + p.r) {
        const prevInv = p.invincible;
        this.hurt(b.damage);
        if (prevInv <= 0 && this.mode !== 'daily') {
          const bSpd = Math.hypot(b.vx, b.vy) || 1;
          this.applyEnemyElementalReaction(b.element || 'impact', b.vx / bSpd, b.vy / bSpd, b.damage, b.ownerKind || '');
        }
        b.life = 0;
      }
    }
    // 推进高阶首领专属战场领域实体（煌龙裂界火柱 / 十字裁决星芒阵 / 蚀月折跃裂隙）
    for (const hz of (this.bossHazards || [])) {
      hz.age += dt;
      const owner = this.enemies.find(b => !b.dead && b.boss && b.id === hz.bossId);
      if (hz.warmup > 0) {
        hz.warmup -= dt;
        if (hz.kind === 'arbiter_cross' && owner) { hz.x = owner.x; hz.y = owner.y; }
        if (hz.warmup <= 0 && !hz.erupted) {
          hz.erupted = true;
          if (hz.kind === 'dragon_pillar') {
            this.rings.push({ x: hz.x, y: hz.y, r: 8, max: hz.r, life: .42, color: '#ff9f43' });
            if (owner) {
              for (let fi = 0; fi < 4; fi++) {
                const fa = hz.phase + (fi / 4) * TAU;
                this.enemyShots.push({ x: hz.x, y: hz.y, vx: Math.cos(fa) * 168, vy: Math.sin(fa) * 168, r: 6.5, life: 4, damage: hz.damage * .75, boss: false, feather: true, curve: 0 });
              }
            }
          } else if (hz.kind === 'void_rift' && owner) {
            const pd = distance(hz, p) || 1;
            owner.x = hz.x - ((p.x - hz.x) / pd) * 95;
            owner.y = hz.y - ((p.y - hz.y) / pd) * 95;
            this.rings.push({ x: owner.x, y: owner.y, r: 16, max: hz.enraged ? 155 : 130, life: .48, color: '#e854b8' });
            const bladeCount = hz.enraged ? 12 : 8;
            for (let vi = 0; vi < bladeCount; vi++) {
              const va = (vi / bladeCount) * TAU;
              this.enemyBullet(owner, Math.cos(va), Math.sin(va), hz.enraged ? 196 : 182, { feather: true, curve: vi % 2 === 0 ? 1.15 : -1.15 });
            }
          }
        }
      } else {
        hz.activeLife -= dt;
        hz.hitTick = Math.max(0, (hz.hitTick || 0) - dt);
        if (hz.kind === 'dragon_pillar') {
          if (p.dashTime <= 0 && hz.hitTick <= 0 && distance(hz, p) < hz.r + p.r * .55) {
            hz.hitTick = .45;
            this.hurt(hz.damage);
          }
        } else if (hz.kind === 'arbiter_cross') {
          if (owner) { hz.x = owner.x; hz.y = owner.y; } else { hz.activeLife = 0; continue; }
          hz.angle += (hz.rotSpeed || .78) * dt;
          if (p.dashTime <= 0 && hz.hitTick <= 0) {
            const dx = p.x - hz.x, dy = p.y - hz.y;
            const distB = Math.hypot(dx, dy);
            if (distB > 22 && distB < (hz.length || 340)) {
              for (let bi = 0; bi < 2; bi++) {
                const ba = hz.angle + bi * (Math.PI * .5);
                const perp = Math.abs(-Math.sin(ba) * dx + Math.cos(ba) * dy);
                if (perp < 13 + p.r * .45) {
                  hz.hitTick = .45;
                  this.hurt(hz.damage);
                  break;
                }
              }
            }
          }
        } else if (hz.kind === 'void_rift') {
          const rd = distance(hz, p);
          if (rd < hz.r && rd > 8 && p.dashTime <= 0) {
            const pull = 68 * (1 - rd / hz.r) * dt;
            p.x += ((hz.x - p.x) / rd) * pull;
            p.y += ((hz.y - p.y) / rd) * pull;
          }
          if (p.dashTime <= 0 && hz.hitTick <= 0 && rd < 34 + p.r * .5) {
            hz.hitTick = .5;
            this.hurt(hz.damage);
          }
        }
      }
    }
    this.bossHazards = (this.bossHazards || []).filter(hz => hz.warmup > 0 || hz.activeLife > 0);

    const convPickup = this.mode !== 'daily' && this.grandConvergenceActive ? ELEMENTAL_GRAND_CONVERGENCE.pickupBonus : 0;
    const expPickup = expMilestone ? expMilestone.pickupBonus : 0;
    const shrineSigilPickup = (this.mode !== 'daily' && this.visitedShrineKinds?.has('radiance') ? 18 : 0)
      + (this.mode !== 'daily' && this.championSigils?.has('tidal_sovereign') ? 16 : 0);
    const effectivePickup = (this.stats.pickup + biomePickupBonus + convPickup + expPickup + shrineSigilPickup) * (this.evolutions.has('galaxy') ? 1.2 : 1);
    for (const gem of this.gems) {
      const d = distance(gem, p);
      if (d < effectivePickup) gem.attracted = true;
      if (gem.attracted) { const gSpeed = 300 + (effectivePickup - Math.min(effectivePickup, d)) * 3; gem.x += (p.x - gem.x) / (d || 1) * Math.min(gSpeed * dt, d); gem.y += (p.y - gem.y) / (d || 1) * Math.min(gSpeed * dt, d); }
      if (distance(gem, p) < 19) { const boost = this.xpBoostTimer > 0 ? 1.35 : 1; this.xp += gem.value * this.stats.xpMultiplier * biomeXpMul * boost; this.score += Math.round(gem.value * 5 * biomeXpMul); gem.dead = true; }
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

      this.obeliskTimer = (this.obeliskTimer ?? 11) - dt;
      if (this.obeliskTimer <= 0) {
        if ((this.obelisks || []).filter(o => !o.done).length < 1) this.spawnObelisk();
        this.obeliskTimer = 30 + this.shrineRng() * 8;
      }
      for (const ob of (this.obelisks || [])) {
        if (ob.done) continue;
        ob.age += dt; ob.life -= dt;
        if (ob.life <= 0) { ob.done = true; continue; }
        if (distance(ob, p) <= ob.r + p.r) {
          ob.progress = Math.min(1, ob.progress + dt / 3.2);
          ob.active = true;
          if (ob.progress >= 1) this.completeObelisk(ob);
        } else {
          ob.active = false;
          ob.progress = Math.max(0, ob.progress - dt * .08);
        }
      }
      this.obelisks = (this.obelisks || []).filter(o => !o.done);

      for (const tr of (this.turrets || [])) {
        if (tr.expired) continue;
        tr.age += dt;
        tr.life -= dt;
        tr.fireTimer -= dt;
        if (tr.life > 0 && tr.fireTimer <= 0) {
          const candidates = this.enemies.filter(e => !e.dead && distance(e, tr) < 395).sort((a, b) => {
            const aWard = ((a.boss && (a.wardHp || 0) > 0) || (a.champion && (a.championWardHp || 0) > 0)) ? 1 : 0;
            const bWard = ((b.boss && (b.wardHp || 0) > 0) || (b.champion && (b.championWardHp || 0) > 0)) ? 1 : 0;
            if (bWard !== aWard) return bWard - aWard;
            return distance(a, tr) - distance(b, tr);
          });
          if (candidates.length) {
            const tgt = candidates[0];
            const ang = Math.atan2(tgt.y - tr.y, tgt.x - tr.x);
            tr.aimAngle = ang;
            const trDmg = (this.stats.damage * 1.18 + this.level * 5.4) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
            this.shots.push({
              x: tr.x,
              y: tr.y - 12,
              vx: Math.cos(ang) * 585,
              vy: Math.sin(ang) * 585,
              damage: trDmg,
              crit: true,
              starLance: true,
              turretBolt: true,
              r: Math.max(5.5, this.stats.shotSize * 1.15),
              life: .75,
              pierce: 2,
              hits: new Set(),
              angle: ang,
              heroId: this.characterId,
              infusionElem: tr.element,
            });
            tr.shotsFired = (tr.shotsFired || 0) + 1;
            tr.fireTimer = 1.10;
          } else {
            tr.fireTimer = .30;
          }
        }
        if (tr.life <= 0 && !tr.expired) {
          tr.expired = true;
          this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, tr) > 185);
          this.gems.push({ x: tr.x, y: tr.y, value: 12 + this.level * 2, rare: true, attracted: true });
          this.rings.push({ x: tr.x, y: tr.y, r: 14, max: 185, life: .55, color: tr.color });
        }
      }
      this.turrets = (this.turrets || []).filter(tr => !tr.expired && tr.life > 0);

      this.goblinTimer = (this.goblinTimer ?? 24) - dt;
      if (this.goblinTimer <= 0) {
        if (!this.enemies.some(e => e.goblin && !e.dead)) this.spawnTreasureGoblin();
        this.goblinTimer = 38 + this.podRng() * 10;
      }

      // 战场四大星界圣物刷新与拾取
      this.relicTimer = (this.relicTimer ?? 29) - dt;
      if (this.relicTimer <= 0) {
        if ((this.relics || []).filter(r => !r.collected).length < 2) this.spawnRelic();
        this.relicTimer = 33 + (this.relicRng ? this.relicRng() : this.podRng()) * 10;
      }
      for (const rel of (this.relics || [])) {
        if (rel.collected) continue;
        rel.age += dt; rel.life -= dt;
        if (rel.life <= 0) { rel.collected = true; continue; }
        if (distance(rel, p) < rel.r + p.r + 10) this.collectRelic(rel);
      }
      this.relics = (this.relics || []).filter(r => !r.collected);

      // 战场四象元素共鸣星阵刷新与踏入 12 秒全武器双元素附魔
      this.nexusTimer = (this.nexusTimer ?? 17) - dt;
      if (this.nexusTimer <= 0) {
        if ((this.nexuses || []).filter(nx => !nx.used).length < 1) this.spawnElementalNexus();
        this.nexusTimer = 25 + (this.shrineRng ? this.shrineRng() : this.fxRng()) * 8;
      }
      for (const nx of (this.nexuses || [])) {
        if (nx.used) continue;
        nx.age += dt; nx.life -= dt;
        if (nx.life <= 0) { nx.used = true; continue; }
        if (distance(nx, p) < nx.r + p.r + 6) this.activateElementalNexus(nx);
      }
      this.nexuses = (this.nexuses || []).filter(nx => !nx.used);

      // 第 3+ 星章专属：四象元素冠冕精英周期降临
      if ((this.chapter || 1) >= 3) {
        this.championTimer = (this.championTimer ?? 28) - dt;
        if (this.championTimer <= 0) {
          const liveChampions = this.enemies.filter(e => !e.dead && e.champion).length;
          if (liveChampions < 2) this.spawnElementalChampion();
          this.championTimer = 34 + (this.championRng ? this.championRng() : this.fxRng()) * 10;
        }
      }

      // 第 4+ 高阶星章专属：深空奇遇星门契约刷新、踏入缔约与 14 秒风险祝福试炼推进
      if ((this.chapter || 1) >= 4) {
        if (!this.activeCovenant) {
          this.covenantTimer = (this.covenantTimer ?? 24) - dt;
          if (this.covenantTimer <= 0) {
            if ((this.covenantGates || []).filter(g => !g.used).length < 1) this.spawnCovenantGate();
            this.covenantTimer = 38 + (this.covenantRng ? this.covenantRng() : this.shrineRng()) * 10;
          }
        }
        for (const cg of (this.covenantGates || [])) {
          if (cg.used) continue;
          cg.age += dt; cg.life -= dt;
          if (cg.life <= 0) { cg.used = true; continue; }
          if (!this.activeCovenant && distance(cg, p) <= cg.r + p.r + 6) {
            this.activateCovenantGate(cg);
          }
        }
        this.covenantGates = (this.covenantGates || []).filter(g => !g.used);
      }
      if (this.activeCovenant) {
        this.activeCovenant.remaining -= dt;
        if (this.activeCovenant.id === 'eclipse_aegis') {
          this.covenantHazardTick = (this.covenantHazardTick ?? 3.4) - dt;
          if (this.covenantHazardTick <= 0) {
            this.covenantHazardTick = 3.5;
            const ha = (this.covenantRng ? this.covenantRng() : this.fxRng()) * TAU;
            this.bossHazards.push({
              id: ++this.bossHazardId,
              kind: 'dragon_pillar',
              bossId: -1,
              x: p.x + Math.cos(ha) * 42,
              y: p.y + Math.sin(ha) * 42,
              r: 46,
              phase: ha,
              age: 0,
              warmup: 1.1,
              activeLife: 1.5,
              damage: 16 + (this.chapter || 4) * 2.4,
              erupted: false,
            });
          }
        }
        if (this.activeCovenant.remaining <= 0) {
          this.completeActiveCovenant();
        }
      }

      // 九霄雷鼓匣：4 面环身紫金雷鼓自动落雷劈击并麻痹周围强敌
      if ((this.relicDrumTimer || 0) > 0) {
        this.relicDrumPulse = (this.relicDrumPulse ?? 0) - dt;
        if (this.relicDrumPulse <= 0) {
          this.relicDrumPulse = .85;
          const nearDrum = this.enemies.filter(e => !e.dead && distance(e, p) < 270).sort((a, b) => distance(a, p) - distance(b, p)).slice(0, 3);
          for (const tgt of nearDrum) {
            this.arcs.push({ ax: p.x, ay: p.y - 12, bx: tgt.x, by: tgt.y, life: .24, offset: (this.fxRng() - .5) * 26 });
            tgt.slow = Math.max(tgt.slow || 0, 1.4);
            tgt.slowFactor = Math.min(tgt.slowFactor || 1, .52);
            this.hit(tgt, this.stats.damage * 1.25 + this.level * 5.2, true);
          }
          if (nearDrum.length) this.tone(860, .06, 'triangle', .022, 220);
        }
      }

      // 万象龙魂玺：双金龙环绕护驾，自动喷吐追踪金龙焰弹
      if ((this.relicDragonTimer || 0) > 0) {
        this.relicDragonPulse = (this.relicDragonPulse ?? 0) - dt;
        if (this.relicDragonPulse <= 0) {
          const nearDrag = this.enemies.filter(e => !e.dead && distance(e, p) < 420).sort((a, b) => distance(a, p) - distance(b, p));
          if (nearDrag.length) {
            for (let di = 0; di < 2; di++) {
              const da = this.time * 2.8 + di * Math.PI;
              const ox = p.x + Math.cos(da) * 34, oy = p.y + Math.sin(da) * 24 - 10;
              const tgt = nearDrag[di % nearDrag.length];
              const dd = Math.hypot(tgt.x - ox, tgt.y - oy) || 1;
              this.petShots.push({ x: ox, y: oy, vx: (tgt.x - ox) / dd * 540, vy: (tgt.y - oy) / dd * 540, r: 7.5, damage: this.stats.damage * 1.35 + this.level * 5.8, life: 1.3, targetId: tgt.id, dragon: true });
            }
            this.relicDragonPulse = .75;
          } else {
            this.relicDragonPulse = .25;
          }
        }
      }

      // 破晓流星火雨动态天象：周期性天降金焰流星轰击怪群并坠落稀有金星
      if (activePhenomId === 'meteor_shower') {
        this.meteorStrikeTimer = (this.meteorStrikeTimer ?? .4) - dt;
        if (this.meteorStrikeTimer <= 0) {
          this.meteorStrikeTimer = 1.05;
          const rng = this.celestialRng || this.fxRng;
          const nearTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 340);
          let tx, ty;
          if (nearTargets.length) {
            const pick = nearTargets[Math.floor(rng() * nearTargets.length)];
            tx = pick.x; ty = pick.y;
          } else {
            const ma = rng() * TAU, mr = 75 + rng() * 145;
            tx = p.x + Math.cos(ma) * mr; ty = p.y + Math.sin(ma) * mr;
          }
          this.meteors.push({ x: tx, y: ty, progress: 0, r: 88 });
        }
      }
      for (const m of (this.meteors || [])) {
        m.progress += dt / .52;
        if (m.progress >= 1 && !m.done) {
          m.done = true;
          this.rings.push({ x: m.x, y: m.y, r: 10, max: m.r, life: .45, color: '#ffd468' });
          this.puff(m.x, m.y, '#ff9f43', 10, 95);
          for (const e of this.enemies) if (!e.dead && distance(e, m) < m.r + e.r) {
            this.hit(e, this.stats.damage * 1.65 + this.level * 6.5, true, false);
          }
          if (this.gems.length < 280) {
            this.gems.push({ x: m.x, y: m.y, value: 8 + Math.floor(this.level * .8), rare: true, attracted: false });
          }
        }
      }
      this.meteors = (this.meteors || []).filter(m => !m.done);

      if (this.characterId === 'seraph' || this.characterId === 'yaohua') {
        this.auraTimer = (this.auraTimer ?? .45) - dt;
        if (this.auraTimer <= 0) {
          this.auraTimer = this.characterId === 'yaohua' ? .42 : .48;
          const auraR = this.characterId === 'yaohua' ? 124 : 106;
          const auraDmg = (this.characterId === 'yaohua' ? 22 : 14) + this.level * (this.characterId === 'yaohua' ? 4.8 : 3.8);
          let hitAny = false;
          for (const e of this.enemies) if (!e.dead && distance(e, p) < auraR) {
            this.hit(e, auraDmg, false);
            hitAny = true;
          }
          if (hitAny && !this.reducedMotion) this.rings.push({ x: p.x, y: p.y, r: 22, max: auraR, life: .28, color: this.characterId === 'yaohua' ? '#ffb703' : '#fff098' });
        }
      }

      if (this.characterId === 'sovereign' || this.characterId === 'xiyin' || this.characterId === 'linxue' || this.characterId === 'miaoxing' || this.characterId === 'yaohua') {
        this.dragonCannonTimer = (this.dragonCannonTimer ?? .95) - dt;
        if (this.dragonCannonTimer <= 0) {
          const near = this.enemies.filter(e => !e.dead && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p));
          if (near.length) {
            const bonusBase = this.characterId === 'yaohua' ? 32 : this.characterId === 'miaoxing' ? 30 : this.characterId === 'linxue' ? 28 : this.characterId === 'xiyin' ? 26 : 24;
            for (const [idx, side] of [-1, 1].entries()) {
              const tgt = near[idx % near.length];
              const cx = p.x + side * 24, cy = p.y - 24;
              const d = Math.hypot(tgt.x - cx, tgt.y - cy) || 1;
              this.petShots.push({ x: cx, y: cy, vx: (tgt.x - cx) / d * 530, vy: (tgt.y - cy) / d * 530, r: 7, damage: bonusBase + this.level * 6.5, life: 1.25, targetId: tgt.id, dragon: true });
            }
            this.dragonCannonTimer = .92;
          } else {
            this.dragonCannonTimer = .3;
          }
        }
      }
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
      if (this.mode !== 'daily' && this.familiarActive && this.familiarSpec) {
        this.familiarFireTimer -= dt;
        if (this.familiarFireTimer <= 0) {
          const famX = p.x + (p.facing || 1) * 27, famY = p.y - 20;
          const famTargets = this.enemies.filter(e => !e.dead && distance(e, p) < 460).sort((a, b) => distance(a, p) - distance(b, p));
          if (famTargets.length) {
            const volley = this.familiarAscended ? 2 : 1;
            const famDmg = (this.stats.damage * (this.familiarAscended ? 1.08 : .86) + this.level * 5.0) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
            for (let bi = 0; bi < volley; bi++) {
              const tgt = famTargets[bi % famTargets.length];
              const sy = famY + (bi === 0 ? 0 : 7);
              const d = Math.hypot(tgt.x - famX, tgt.y - sy) || 1;
              this.petShots.push({
                x: famX,
                y: sy,
                vx: (tgt.x - famX) / d * 485,
                vy: (tgt.y - sy) / d * 485,
                r: 6.5,
                damage: famDmg,
                life: 1.3,
                targetId: tgt.id,
                familiar: true,
                element: this.familiarSpec.assistElement,
                color: this.familiarSpec.color,
                accent: this.familiarSpec.accent,
              });
            }
            this.familiarShotsFired = (this.familiarShotsFired || 0) + volley;
            this.familiarFireTimer = this.familiarAscended ? 1.42 : 1.92;
          } else {
            this.familiarFireTimer = .35;
          }
        }
      }
      for (const ps of this.petShots) {
        ps.life -= dt;
        const tgt = this.enemies.find(e => !e.dead && e.id === ps.targetId);
        if (tgt) {
          const d = distance(tgt, ps) || 1;
          const spd = ps.familiar ? 485 : 460;
          ps.vx = mix(ps.vx, (tgt.x - ps.x) / d * spd, Math.min(1, dt * 8.5));
          ps.vy = mix(ps.vy, (tgt.y - ps.y) / d * spd, Math.min(1, dt * 8.5));
        }
        ps.x += ps.vx * dt; ps.y += ps.vy * dt;
        for (const e of this.enemies) {
          if (!e.dead && distance(e, ps) < e.r + ps.r) {
            if (ps.element && this.mode !== 'daily') {
              const wardDmg = ps.damage * (ps.trinityLance ? 1.85 : ps.counterLance ? 1.8 : 1.0);
              if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, wardDmg, ps.element, false);
              if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, wardDmg, ps.element, false);
            }
            this.hit(e, ps.damage, true);
            if (!e.dead && ps.element && this.mode !== 'daily') {
              this.triggerElementalSymphonyReaction(e, ps.element, ps.damage);
              if (!e.dead) {
                if (ps.element === 'water') e.drenchedTimer = Math.max(e.drenchedTimer || 0, 1.7);
                else if (ps.element === 'frost') { e.chillTimer = Math.max(e.chillTimer || 0, 1.9); e.slow = Math.max(e.slow || 0, 1.5); e.slowFactor = Math.min(e.slowFactor || 1, .58); }
                else if (ps.element === 'thunder') e.shockTimer = Math.max(e.shockTimer || 0, 1.5);
                else if (ps.element === 'flame') { e.burnTimer = Math.max(e.burnTimer || 0, 2.1); e.burnDps = Math.max(e.burnDps || 0, ps.damage * .26); }
              }
            }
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
    if (this.gems.length > 300) {
      const older = this.gems.splice(0, this.gems.length - 260); const total = older.reduce((n, g) => n + g.value, 0);
      this.gems.push({ x: p.x + 100, y: p.y + 40, value: total, attracted: false, rare: true });
    }
    for (const sb of this.skillBursts) sb.age += dt;
    this.skillBursts = this.skillBursts.filter(sb => sb.age < sb.duration);
    if (this.unisonBursts) {
      for (const ub of this.unisonBursts) ub.age += dt;
      this.unisonBursts = this.unisonBursts.filter(ub => ub.age < ub.duration);
    }
    if (this.convergenceBursts) {
      for (const cb of this.convergenceBursts) cb.age += dt;
      this.convergenceBursts = this.convergenceBursts.filter(cb => cb.age < cb.duration);
    }
    if (this.reactionBursts) {
      for (const rb of this.reactionBursts) rb.age += dt;
      this.reactionBursts = this.reactionBursts.filter(rb => rb.age < rb.duration);
    }
    if (this.impactBursts) {
      for (const burst of this.impactBursts) burst.age += dt;
      this.impactBursts = this.impactBursts.filter(burst => burst.age < burst.duration);
    }
    for (const q of this.particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .96; q.vy *= .96; }
    for (const q of this.labels) { q.life -= dt; if (!this.reducedMotion) q.y -= dt * 26; }
    for (const q of this.arcs) q.life -= dt;
    for (const q of this.rings) { q.life -= dt; q.r = mix(q.r, q.max, Math.min(1, dt * 6)); }
    this.particles = this.particles.filter(q => q.life > 0); this.labels = this.labels.filter(q => q.life > 0);
    this.arcs = this.arcs.filter(q => q.life > 0); this.rings = this.rings.filter(q => q.life > 0); this.shake = Math.max(0, this.shake - dt * 20);
    if (this.state === 'playing' && this.xp >= this.xpNext) this.levelUp();
    this.hudTimer -= dt; if (this.hudTimer <= 0) { this.emitHud(); this.hudTimer = .08; }
  }

  /** 唤醒一场无限星章动态天象（流星火雨、极光星潮、双月日珥或超新星冕），同步更新章节叙事与天象增益。 */
  triggerCelestialPhenomenon(forcedId) {
    if (this.mode === 'daily') return null;
    const rng = this.celestialRng || this.fxRng;
    const spec = forcedId
      ? getCelestialPhenomenon(forcedId)
      : CHAPTER_CELESTIAL_PHENOMENA[Math.floor(rng() * CHAPTER_CELESTIAL_PHENOMENA.length)];
    this.celestialEvent = { id: spec.id, name: spec.name, color: spec.color, accent: spec.accent, effect: spec.effect };
    this.celestialTimer = spec.duration || 14;
    if (spec.id === 'meteor_shower') this.meteorStrikeTimer = .18;
    const biomeId = this.player ? getWorldBiome(this.player.x, this.player.y).id : (this.currentBiomeId || 'sanctuary');
    this.currentStory = getInfiniteStageNarrative(this.chapter || 1, biomeId, this.characterId, spec.id);
    if (this.player) {
      this.rings.push({ x: this.player.x, y: this.player.y, r: 20, max: 230, life: .8, color: spec.color });
      this.float(this.player.x, this.player.y - 52, `✦ ${spec.name}!`, spec.color, true);
    }
    this.cb.onEvent?.({ type: 'celestial', title: `深空天象 · ${spec.name}`, text: spec.effect });
    this.emitHud();
    return this.celestialEvent;
  }

  /** 推进至新的无限星章，触发星门跃迁天象过场、新剧情播报、高阶遗物共鸣觉醒与战场星界圣物赐福。 */
  advanceInfiniteChapter(nextChapter, biomeId = 'sanctuary', victory = '') {
    this.chapter = Math.max(1, Math.floor(Number(nextChapter) || 1));
    this.stageWarpTimer = Math.max(this.stageWarpTimer || 0, 3.2);
    this.syncRelicResonance(this.mode !== 'daily');
    if (this.mode !== 'daily' && this.chapter >= 2) {
      const phenom = getCelestialPhenomenon(this.chapter - 2);
      this.celestialEvent = { id: phenom.id, name: phenom.name, color: phenom.color, accent: phenom.accent, effect: phenom.effect };
      this.celestialTimer = phenom.duration || 14;
      this.celestialNextTimer = 46;
      if (phenom.id === 'meteor_shower') this.meteorStrikeTimer = .2;
    }
    const phenomId = this.mode !== 'daily' && this.celestialEvent && this.celestialTimer > 0 ? this.celestialEvent.id : '';
    const story = getInfiniteStageNarrative(this.chapter, biomeId, this.characterId, phenomId);
    this.currentStory = story;
    if (this.player) {
      this.rings.push({ x: this.player.x, y: this.player.y, r: 24, max: 280, life: .95, color: '#7ee8ff' });
      if (this.mode !== 'daily') {
        const heal = Math.max(12, Math.round(this.stats.maxHp * .12));
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
        if ((this.relics || []).filter(r => !r.collected).length < 3) this.spawnRelic();
        if (this.chapter >= 4 && this.chapter % 2 === 0 && !this.activeCovenant && (this.covenantGates || []).filter(g => !g.used).length < 1) {
          this.spawnCovenantGate();
        }
      }
    }
    this.chord([523.25, 659.25, 783.99, 1046.5], .3, 'triangle', .030);
    this.cb.onEvent?.({ type: 'story', chapter: this.chapter, title: story.title, text: story.line, victory });
    this.emitHud();
  }

  /** 重新评估当前星章下的星神遗物共鸣树阶数，并在新共鸣节点或诸天万神星冕觉醒时触发圣环播报。 */
  syncRelicResonance(announce = true) {
    const prev = this.relicResonance || { branches: {}, pantheon: false };
    const next = evaluateRelicResonanceTree(this.relicVault || {}, this.chapter || 1);
    this.relicResonance = next;
    if (!announce || this.mode === 'daily' || !this.player) return next;
    for (const node of next.activeNodes) {
      if (node.id === 'genesis_pantheon') {
        if (!prev.pantheon) {
          this.rings.push({ x: this.player.x, y: this.player.y, r: 22, max: 320, life: .95, color: node.color });
          this.float(this.player.x, this.player.y - 54, `♛ ${node.tierName}!`, node.color, true);
          this.chord([523.25, 659.25, 783.99, 1046.5, 1318.5], .34, 'triangle', .034);
          this.cb.onEvent?.({ type: 'evolution', title: `终极星冕觉醒 · ${node.tierName}`, text: node.summary });
        }
        continue;
      }
      const oldTier = prev.branches?.[node.id] || 0;
      if (node.tier > oldTier) {
        this.rings.push({ x: this.player.x, y: this.player.y, r: 18, max: 245, life: .78, color: node.color });
        this.float(this.player.x, this.player.y - 46, `✦ 星神共鸣 · ${node.tierName}!`, node.color, true);
        this.chord([523.25, 659.25, 783.99, 1046.5], .28, 'triangle', .032);
        this.cb.onEvent?.({ type: 'evolution', title: `${node.name}（${node.shortTag}）`, text: `${node.tierName}：${node.summary}` });
      }
    }
    return next;
  }

  /** 计算指定方位角在当前视口外侧安全生成怪物的世界半径。 */
  spawnRadius(angle) {
    const hw = this.width / this.zoom / 2 + 80, hh = this.height / this.zoom / 2 + 80;
    return Math.min(hw / Math.max(.001, Math.abs(Math.cos(angle))), hh / Math.max(.001, Math.abs(Math.sin(angle))));
  }

  /** 按当前角色等级、无限星章与所在星域生态生成差异化怪物、阶梯险度与王冠精英个体。 */
  spawnEnemy(forced) {
    const roll = this.spawnRng(), t = this.time;
    const a = this.spawnRng() * TAU, radius = this.spawnRadius(a);
    const sx = this.player.x + Math.cos(a) * radius;
    const sy = this.player.y + Math.sin(a) * radius;
    const spawnBiome = getWorldBiome(sx, sy);
    const bp = getBiomeMonsterProfile(spawnBiome.id);
    const lvl = this.level || 1;
    const ch = this.chapter || 1;

    let kind = forced;
    if (!kind) {
      const canLeviathan = t > 45 && (lvl >= 18 || ch >= 7 || t > 450);
      const canColossus = t > 45 && (lvl >= 15 || ch >= 6 || t > 380);
      const canDragonKoron = t > 38 && (lvl >= 14 || ch >= 5 || t > 350);
      const canPsychicMew = t > 40 && (lvl >= 13 || ch >= 5 || t > 330);
      const canValkyrie = t > 45 && (lvl >= 12 || ch >= 5 || t > 310);
      const canBaltan = t > 34 && (lvl >= 11 || ch >= 4 || t > 265);
      const canPrism = t > 45 && (lvl >= 10 || ch >= 4 || t > 240);
      const canBullKing = t > 30 && (lvl >= 9 || ch >= 4 || t > 210);
      const canUltraHero = t > 28 && (lvl >= 8 || ch >= 3 || t > 185);
      const canSaiyanGoku = t > 25 && (lvl >= 7 || ch >= 3 || t > 165);
      const canWraith = t > 45 && (lvl >= 7 || ch >= 3 || t > 175);
      const canCalcifer = t > 22 && (lvl >= 6 || ch >= 3 || t > 140);
      const canGengar = t > 24 && (lvl >= 6 || ch >= 3 || t > 145);
      const canNoFace = t > 18 && (lvl >= 5 || ch >= 2 || t > 110);
      const canCharWyvern = t > 20 && (lvl >= 5 || ch >= 2 || t > 115);
      const canSuperQiang = t > 15 && (lvl >= 4 || ch >= 2 || t > 90);
      const canSentinel = t > 45 && (lvl >= 4 || ch >= 2 || t > 105);
      const canTier3Anime = t > 12 || lvl >= 3 || ch >= 2;
      const canTier2Anime = t > 5 || lvl >= 2;
      if (this.mode !== 'daily' && roll > .34) {
        const availPref = bp.preferredSpecies.filter(sp =>
          (sp !== 'leviathan' || canLeviathan) &&
          (sp !== 'colossus' || canColossus) &&
          (sp !== 'dragonkoron' || canDragonKoron) &&
          (sp !== 'psychicmew' || canPsychicMew) &&
          (sp !== 'valkyrie' || canValkyrie) &&
          (sp !== 'baltanclaw' || canBaltan) &&
          (sp !== 'prism' || canPrism) &&
          (sp !== 'bullking' || canBullKing) &&
          (sp !== 'ultrahero' || canUltraHero) &&
          (sp !== 'saiyangoku' || canSaiyanGoku) &&
          (sp !== 'wraith' || canWraith) &&
          (sp !== 'calciferflame' || canCalcifer) &&
          (sp !== 'gengarghost' || canGengar) &&
          (sp !== 'nofaceghost' || canNoFace) &&
          (sp !== 'charwyvern' || canCharWyvern) &&
          (sp !== 'superqiang' || canSuperQiang) &&
          (sp !== 'sentinel' || canSentinel) &&
          ((sp !== 'monkeyking' && sp !== 'leafninja') || canTier3Anime) &&
          ((sp !== 'squirturtle' && sp !== 'foxspirit' && sp !== 'reindeerdoc') || canTier2Anime) &&
          (sp !== 'charger' || t > 90 || lvl >= 4) &&
          (sp !== 'mage' || t > 50 || lvl >= 3)
        );
        if (availPref.length) {
          kind = availPref[Math.floor(roll * 997) % availPref.length];
        }
      }
      if (!kind) {
        if (this.mode !== 'daily') {
          if (canLeviathan && roll > .95) kind = 'leviathan';
          else if (canColossus && roll > .925) kind = 'colossus';
          else if (canDragonKoron && roll > .90) kind = 'dragonkoron';
          else if (canPsychicMew && roll > .875) kind = 'psychicmew';
          else if (canValkyrie && roll > .85) kind = 'valkyrie';
          else if (canBaltan && roll > .82) kind = 'baltanclaw';
          else if (canPrism && roll > .795) kind = 'prism';
          else if (canBullKing && roll > .765) kind = 'bullking';
          else if (canUltraHero && roll > .73) kind = 'ultrahero';
          else if (canSaiyanGoku && roll > .695) kind = 'saiyangoku';
          else if (canWraith && roll > .67) kind = 'wraith';
          else if (canCalcifer && roll > .64) kind = 'calciferflame';
          else if (canGengar && roll > .61) kind = 'gengarghost';
          else if (canNoFace && roll > .58) kind = 'nofaceghost';
          else if (canCharWyvern && roll > .55) kind = 'charwyvern';
          else if (canSuperQiang && roll > .52) kind = 'superqiang';
          else if (canSentinel && roll > .49) kind = 'sentinel';
          else if (canTier3Anime && roll > .42) kind = ((Math.floor(roll * 100) % 2) === 0 ? 'monkeyking' : 'leafninja');
          else if (t > 95 && roll > .39) kind = 'charger';
          else if (t > 55 && roll > .36) kind = 'mage';
          else if (canTier2Anime && roll > .25) {
            const tier2Pool = ['squirturtle', 'foxspirit', 'reindeerdoc', 'slime'];
            kind = tier2Pool[Math.floor(roll * 887) % tier2Pool.length];
          } else {
            const starterPool = ['strawpirate', 'ggbondpig', 'totorospirit', 'sootsprite', 'pikamouse', 'snowking', 'tmallcat', 'jddog', 'ghost', 'bat'];
            kind = starterPool[Math.floor(roll * 991) % starterPool.length];
          }
        } else {
          if (canLeviathan && roll > .92) kind = 'leviathan';
          else if (canColossus && roll > .89) kind = 'colossus';
          else if (canValkyrie && roll > .86) kind = 'valkyrie';
          else if (canPrism && roll > .82) kind = 'prism';
          else if (canWraith && roll > .75) kind = 'wraith';
          else if (canSentinel && roll > .66) kind = 'sentinel';
          else if (t > 135 && roll > .78) kind = 'charger';
          else if (t > 65 && roll > .72) kind = 'mage';
          else if (t > 35 && roll > .52) kind = 'slime';
          else if (t > 15 && roll > .28) kind = 'bat';
          else kind = 'ghost';
        }
      }
    }

    const base = ENEMY_BASE_STATS[kind] || ENEMY_BASE_STATS.ghost;
    const useRegionalScaling = this.mode !== 'daily';
    const levelScale = useRegionalScaling ? (1 + Math.max(0, lvl - 1) * .045 + Math.max(0, ch - 1) * .11) : 1;
    const hpBiome = useRegionalScaling ? bp.hpMul : 1;
    const dmgBiome = useRegionalScaling ? bp.dmgMul : 1;
    const spdBiome = useRegionalScaling ? bp.spdMul : 1;
    const xpBiome = useRegionalScaling ? bp.xpMul : 1;

    const eliteChance = useRegionalScaling && (lvl >= 5 || ch >= 2)
      ? Math.min(.28, .06 + bp.eliteBonus + Math.max(0, ch - 2) * .022)
      : 0;
    const isElite = !forced && eliteChance > 0 && ((roll * 131) % 1) < eliteChance;

    const timeScale = 1 + t / 260;
    const hp = base[0] * timeScale * levelScale * hpBiome * (isElite ? 1.78 : 1);
    const r = Math.round(base[2] * (isElite ? 1.22 : 1));
    const speed = base[1] * (1 + Math.min(.55, t / 1050)) * spdBiome * (isElite ? 1.08 : 1);
    const damage = base[3] * (1 + t / 540) * levelScale * dmgBiome * (isElite ? 1.2 : 1);
    const xp = Math.max(1, Math.round(base[4] * xpBiome * (isElite ? 2.4 : 1)));

    const enemy = {
      id: ++this.enemyId,
      kind,
      x: sx,
      y: sy,
      r,
      hp,
      maxHp: hp,
      speed,
      damage,
      xp,
      elite: isElite,
      biomeId: useRegionalScaling ? spawnBiome.id : 'sanctuary',
      biomeTrait: useRegionalScaling ? bp.traitId : 'starlight',
      crestColor: useRegionalScaling ? bp.crestColor : '#ffd878',
      hazardTier: useRegionalScaling ? bp.tier : 1,
      frostPlates: useRegionalScaling && bp.traitId === 'frost_armor' ? 1 : 0,
      rockShields: kind === 'colossus' ? 3 : 0,
      voidBlinked: false,
      age: this.spawnRng() * 10,
      flash: 0,
      slow: 0,
      attack: 2 + this.spawnRng(),
      telegraph: 0,
      orbitHit: 0,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  /** 生成第 1..∞ 阶无限首领实体并触发首领剧情播报与低频警示音。 */
  spawnBoss() {
    const stage = ++this.bossesSpawned;
    const a = this.spawnRng() * TAU, radius = this.spawnRadius(a);
    const profile = getInfiniteBossProfile(stage);
    const biome = this.mode !== 'daily' ? getBiomeMonsterProfile(getWorldBiome(this.player.x, this.player.y).id) : null;
    const biomeMul = biome ? (0.9 + biome.hpMul * 0.15) : 1;
    const baseHp = [0, 650, 1600, 3400][stage] || Math.round(3400 * Math.pow(1.42, stage - 3));
    const hp = Math.round(baseHp * biomeMul);
    const name = profile.name;
    const boss = {
      id: ++this.enemyId,
      kind: 'boss',
      boss: true,
      stage,
      lineageId: profile.lineageId || 'night_king',
      mechanicId: profile.mechanicId || 'eclipse_crown',
      mechanicName: profile.mechanicName || '永夜蚀日弹幕',
      counterTip: profile.counterTip || '',
      name,
      title: profile.title,
      crestColor: profile.color,
      x: this.player.x + Math.cos(a) * radius,
      y: this.player.y + Math.sin(a) * radius,
      hp,
      maxHp: hp,
      r: stage >= 4 ? 45 : stage === 3 ? 43 : 36,
      speed: 38 + Math.min(stage, 8) * 4.5,
      damage: 22 + stage * 4.8,
      xp: 65 + stage * 32,
      age: 0,
      flash: 0,
      slow: 0,
      orbitHit: 0,
      attack: 3,
      specialTimer: stage >= 4 ? 3.2 : 999,
      vulnerableTimer: 0,
      orbShieldActive: false,
      enraged: false,
      telegraph: 0,
      wardId: '',
      wardName: '',
      wardShortTag: '',
      wardGlyph: '',
      wardColor: '',
      wardAccent: '',
      wardWeakElements: [],
      wardWeakLabel: '',
      wardHp: 0,
      wardMaxHp: 0,
    };
    if (stage >= 8 && this.mode !== 'daily') {
      const wardSpec = getBossElementalWard(boss.mechanicId, stage);
      if (wardSpec) {
        const wardMax = Math.max(240, Math.round(hp * .28));
        boss.wardId = wardSpec.id;
        boss.wardName = wardSpec.name;
        boss.wardShortTag = wardSpec.shortTag;
        boss.wardGlyph = wardSpec.glyph;
        boss.wardColor = wardSpec.color;
        boss.wardAccent = wardSpec.accent;
        boss.wardWeakElements = [...wardSpec.weakElements];
        boss.wardWeakLabel = wardSpec.weakLabel;
        boss.wardMaxHp = wardMax;
        boss.wardHp = wardMax;
        if ((this.nexuses || []).filter(nx => !nx.used).length < 2) {
          this.spawnElementalNexus(wardSpec.weakElements[0]);
        }
      }
    }
    this.enemies.push(boss);
    this.cb.onEvent?.({ type: 'boss', title: `${name} · ${profile.title}`, text: getInfiniteBossNarrative(stage, 'spawn') });
    this.tone(100, .45, 'triangle', .05, 55);
    this.emitHud();
    return boss;
  }

  /** 对第 5+ 阶首领的元素逆鳞护幕结算削减（弱点元素 1.85 倍破幕，元素交响反应 2.6 倍碎幕），归零时引爆破防易伤。 */
  damageBossElementalWard(boss, rawDmg, elemId = '', isReaction = false) {
    if (!boss || !boss.boss || !(boss.wardHp > 0)) return false;
    const isWeak = Boolean(elemId && Array.isArray(boss.wardWeakElements) && boss.wardWeakElements.includes(elemId));
    const mul = isReaction ? 2.6 : (isWeak ? 1.85 : 1.0);
    const bonusBreak = isReaction ? (boss.wardMaxHp || 0) * .08 : 0;
    boss.wardHp = Math.max(0, boss.wardHp - (Math.max(1, rawDmg) * mul + bonusBreak));
    if (boss.wardHp <= 0) {
      this.breakBossElementalWard(boss);
      return true;
    }
    return false;
  }

  /** 击碎第 5+ 阶首领的元素逆鳞护幕：清空周围敌弹、造成 10% 最大生命真伤并令首领陷入 4 秒破防易伤。 */
  breakBossElementalWard(boss) {
    if (!boss || boss.dead) return false;
    boss.wardHp = 0;
    boss.vulnerableTimer = Math.max(boss.vulnerableTimer || 0, 4.0);
    const shatter = Math.max(50, Math.round(boss.maxHp * .10));
    boss.hp = Math.max(1, boss.hp - shatter);
    this.enemyShots = this.enemyShots.filter(b => distance(b, boss) > 260);
    if (!this.reactionBursts) this.reactionBursts = [];
    this.reactionBursts.push({
      id: 'shatter_prism',
      x: boss.x,
      y: boss.y,
      r: 175,
      color: boss.wardColor || '#7ee8ff',
      accent: boss.wardAccent || '#ffd86b',
      age: 0,
      duration: 0.78,
    });
    this.rings.push({ x: boss.x, y: boss.y, r: 20, max: 230, life: .72, color: boss.wardColor || '#7ee8ff' });
    for (let i = 0; i < 3; i++) {
      const ga = (i / 3) * TAU;
      this.gems.push({ x: boss.x + Math.cos(ga) * 26, y: boss.y + Math.sin(ga) * 26, value: 14 + this.level * 2, rare: true, attracted: true });
    }
    this.float(boss.x, boss.y - boss.r - 18, `✦ ${boss.wardShortTag || '逆鳞护幕'}击碎 -${shatter}!`, '#7ef9ff', true);
    this.chord([587.33, 739.99, 987.77, 1318.51], .32, 'triangle', .034);
    this.cb.onEvent?.({ type: 'evolution', title: `${boss.name} · 护幕击碎`, text: '元素逆鳞护幕崩解，首领陷入 4.0 秒 +35% 破防易伤状态。' });
    this.emitHud();
    return true;
  }

  /** 在战场生成一座可踏入共鸣的 3D 四象元素星阵（优先选择与当前英雄固有元素互补的跨系元素）。 */
  spawnElementalNexus(forcedElement) {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.shrineRng || this.fxRng;
    const heroElemId = getHeroElementProfile(this.characterId).id;
    const pool = forcedElement
      ? [getElementalResonanceNexus(forcedElement)]
      : ELEMENTAL_RESONANCE_NEXUSES.filter(n => n.element !== heroElemId);
    const candidates = pool.length ? pool : ELEMENTAL_RESONANCE_NEXUSES;
    const spec = candidates[Math.floor(rng() * candidates.length)];
    const a = rng() * TAU, dist = 155 + rng() * 105;
    const nx = {
      id: ++this.nexusId,
      kind: spec.id,
      element: spec.element,
      name: spec.name,
      shortTag: spec.shortTag,
      glyph: spec.glyph,
      color: spec.color,
      accent: spec.accent,
      duration: spec.duration || 12,
      x: this.player.x + Math.cos(a) * dist,
      y: this.player.y + Math.sin(a) * dist,
      r: 26,
      age: 0,
      life: 28,
      used: false,
    };
    if (!this.nexuses) this.nexuses = [];
    this.nexuses.push(nx);
    this.rings.push({ x: nx.x, y: nx.y, r: 8, max: 68, life: .42, color: nx.color });
    this.emitHud();
    return nx;
  }

  /** 踏入并激活四象元素共鸣星阵：立即向周围魔群释放该元素冲击波，并赋予全武器 12 秒双元素附魔。 */
  activateElementalNexus(nx) {
    if (!nx || nx.used || !this.player) return false;
    nx.used = true;
    this.nexusesActivated = (this.nexusesActivated || 0) + 1;
    this.nexusInfusion = {
      id: nx.kind,
      element: nx.element,
      name: nx.name,
      shortTag: nx.shortTag,
      glyph: nx.glyph,
      color: nx.color,
      accent: nx.accent,
      remaining: nx.duration || 12,
    };
    const p = this.player;
    const pulseDmg = (28 + this.level * 6) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
    this.rings.push({ x: nx.x, y: nx.y, r: 16, max: 180, life: .62, color: nx.color });
    this.puff(nx.x, nx.y, nx.color, 14, 110);
    for (const e of this.enemies) {
      if (e.dead || distance(e, nx) > 180) continue;
      if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, pulseDmg, nx.element, false);
      this.hit(e, pulseDmg, true, false);
      if (!e.dead) {
        this.triggerElementalSymphonyReaction(e, nx.element, pulseDmg);
        if (!e.dead) {
          if (nx.element === 'water') e.drenchedTimer = Math.max(e.drenchedTimer || 0, 1.8);
          else if (nx.element === 'frost') { e.chillTimer = Math.max(e.chillTimer || 0, 2.0); e.slow = Math.max(e.slow || 0, 1.8); e.slowFactor = Math.min(e.slowFactor || 1, .56); }
          else if (nx.element === 'thunder') e.shockTimer = Math.max(e.shockTimer || 0, 1.6);
          else if (nx.element === 'flame') { e.burnTimer = Math.max(e.burnTimer || 0, 2.4); e.burnDps = Math.max(e.burnDps || 0, pulseDmg * .28); }
        }
      }
    }
    this.float(p.x, p.y - 42, `${nx.glyph} ${nx.shortTag} ${nx.duration || 12}s`, nx.color, true);
    this.chord([523.25, 659.25, 880, 1174.66], .26, 'triangle', .03);
    this.cb.onEvent?.({ type: 'evolution', title: `星阵附魔 · ${nx.name}`, text: `全武器获得 ${nx.duration || 12} 秒${getElementDamageProfile(nx.element).name}双附魔` });
    this.emitHud();
    return true;
  }

  /** 在第 3+ 星章召唤披覆元素棱镜护幕的四象元素冠冕精英（独立随机流，不干扰基础刷怪序列）。 */
  spawnElementalChampion(forcedAffixId, forcedSpecies) {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.championRng || this.fxRng;
    const affix = forcedAffixId
      ? getElementalChampionAffix(forcedAffixId)
      : ELEMENTAL_CHAMPION_AFFIXES[Math.floor(rng() * ELEMENTAL_CHAMPION_AFFIXES.length)];
    const speciesPool = affix.preferredSpecies || ['pikamouse'];
    const kind = forcedSpecies && ENEMY_BASE_STATS[forcedSpecies]
      ? forcedSpecies
      : speciesPool[Math.floor(rng() * speciesPool.length)];
    const base = ENEMY_BASE_STATS[kind] || ENEMY_BASE_STATS.pikamouse;
    const a = rng() * TAU;
    const radius = this.spawnRadius(a);
    const sx = this.player.x + Math.cos(a) * radius;
    const sy = this.player.y + Math.sin(a) * radius;
    const spawnBiome = getWorldBiome(sx, sy);
    const bp = getBiomeMonsterProfile(spawnBiome.id);
    const lvl = this.level || 1;
    const ch = Math.max(3, this.chapter || 3);
    const t = this.time || 0;
    const levelScale = 1 + Math.max(0, lvl - 1) * .045 + Math.max(0, ch - 1) * .11;
    const hp = Math.round(base[0] * (1 + t / 260) * levelScale * bp.hpMul * 2.45);
    const wardHp = Math.max(32, Math.round(hp * .55));
    const spMeta = ENEMIES.find(x => x.id === kind);
    const champ = {
      id: ++this.enemyId,
      kind,
      name: `${affix.shortTag}·${spMeta?.name || kind}`,
      x: sx,
      y: sy,
      r: Math.round(base[2] * 1.30),
      hp,
      maxHp: hp,
      speed: base[1] * (1 + Math.min(.55, t / 1050)) * bp.spdMul * 1.10,
      damage: base[3] * (1 + t / 540) * levelScale * bp.dmgMul * 1.24,
      xp: Math.max(6, Math.round(base[4] * bp.xpMul * 3.4)),
      elite: true,
      champion: true,
      championAffix: affix.id,
      championElement: affix.element,
      championName: affix.name,
      championShortTag: affix.shortTag,
      championGlyph: affix.glyph,
      championColor: affix.color,
      championAccent: affix.accent,
      championWeakElements: [...affix.weakElements],
      championWardHp: wardHp,
      championWardMaxHp: wardHp,
      biomeId: spawnBiome.id,
      biomeTrait: bp.traitId,
      crestColor: affix.color,
      hazardTier: bp.tier,
      frostPlates: 0,
      rockShields: 0,
      voidBlinked: false,
      age: rng() * 6,
      flash: 0,
      slow: 0,
      attack: 1.8 + rng(),
      telegraph: 0,
      orbitHit: 0,
    };
    this.enemies.push(champ);
    this.rings.push({ x: sx, y: sy, r: 12, max: 86, life: .48, color: affix.color });
    this.cb.onEvent?.({ type: 'shrine', title: `元素冠冕降临 · ${champ.name}`, text: `${affix.weakLabel} · 讨伐获 +8 骨片并缩减战技冷却` });
    this.emitHud();
    return champ;
  }

  /** 对四象元素冠冕精英的棱镜护幕结算削减（弱点元素 1.85 倍，元素交响反应 2.8 倍碎幕），击破后令其陷入 3.6 秒破甲易伤。 */
  damageChampionWard(foe, rawDmg, elemId = '', isReaction = false) {
    if (!foe || !foe.champion || !(foe.championWardHp > 0)) return false;
    const isWeak = Boolean(elemId && Array.isArray(foe.championWeakElements) && foe.championWeakElements.includes(elemId));
    const mul = isReaction ? 2.8 : (isWeak ? 1.85 : 1.0);
    const bonus = isReaction ? (foe.championWardMaxHp || 0) * .15 : 0;
    foe.championWardHp = Math.max(0, foe.championWardHp - (Math.max(1, rawDmg) * mul + bonus));
    if (foe.championWardHp <= 0) {
      foe.championWardHp = 0;
      foe.elemVulnTimer = Math.max(foe.elemVulnTimer || 0, 3.6);
      this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, foe) > 135);
      this.rings.push({ x: foe.x, y: foe.y, r: 12, max: 145, life: .52, color: foe.championColor || '#38bdf8' });
      this.float(foe.x, foe.y - foe.r - 14, `✦ ${foe.championShortTag || '冠冕'}碎幕!`, foe.championAccent || '#fde047', true);
      return true;
    }
    return false;
  }

  /** 释放第 4+ 阶无限首领血脉专属绝技（煌龙火柱 / 十字裁决光束 / 蚀月折跃裂隙 / 护法日冕星核）。 */
  castBossSignatureSkill(boss, nx = 1, ny = 0) {
    if (!boss || boss.dead || !this.player) return null;
    const p = this.player;
    const mech = boss.mechanicId || 'dragon_pillars';
    if (!this.bossHazards) this.bossHazards = [];

    if (mech === 'dragon_pillars') {
      const basePhase = this.spawnRng() * TAU;
      const pillarCount = boss.enraged ? 4 : 3;
      const dist = boss.enraged ? 96 : 88;
      const created = [];
      for (let i = 0; i < pillarCount; i++) {
        const pa = basePhase + (i / pillarCount) * TAU;
        const hz = {
          id: ++this.bossHazardId,
          kind: 'dragon_pillar',
          bossId: boss.id,
          x: p.x + Math.cos(pa) * dist,
          y: p.y + Math.sin(pa) * dist,
          r: boss.enraged ? 54 : 50,
          phase: pa,
          age: 0,
          warmup: boss.enraged ? 1.0 : 1.15,
          activeLife: 2.25,
          damage: boss.damage * .92,
          enraged: Boolean(boss.enraged),
          erupted: false,
        };
        this.bossHazards.push(hz);
        created.push(hz);
      }
      this.float(boss.x, boss.y - boss.r - 12, boss.enraged ? '✹ 蚀日四极火柱!' : '✹ 煌龙裂界火柱!', '#ff9f43', true);
      return created;
    }

    if (mech === 'arbiter_cross') {
      const hz = {
        id: ++this.bossHazardId,
        kind: 'arbiter_cross',
        bossId: boss.id,
        x: boss.x,
        y: boss.y,
        angle: Math.atan2(ny, nx) + .36,
        rotSpeed: boss.enraged ? 1.05 : .78,
        length: boss.enraged ? 365 : 340,
        age: 0,
        warmup: boss.enraged ? .88 : 1.0,
        activeLife: 2.45,
        damage: boss.damage * .88,
        enraged: Boolean(boss.enraged),
        erupted: false,
      };
      this.bossHazards.push(hz);
      this.float(boss.x, boss.y - boss.r - 12, boss.enraged ? '✚ 极速裁决天轮!' : '✚ 十字裁决星芒!', '#52b8ff', true);
      return hz;
    }

    if (mech === 'void_rift') {
      const hz = {
        id: ++this.bossHazardId,
        kind: 'void_rift',
        bossId: boss.id,
        x: mix(boss.x, p.x, .68),
        y: mix(boss.y, p.y, .68),
        r: boss.enraged ? 155 : 135,
        age: 0,
        warmup: boss.enraged ? .85 : .95,
        activeLife: 2.65,
        damage: boss.damage * .85,
        enraged: Boolean(boss.enraged),
        erupted: false,
      };
      this.bossHazards.push(hz);
      this.float(boss.x, boss.y - boss.r - 12, boss.enraged ? '☾ 永夜深渊裂隙!' : '☾ 蚀月折跃裂隙!', '#e854b8', true);
      return hz;
    }

    // dawn_celestial: 神罚护法星核阵（狂暴后扩展为 4 枚可击破护法星核结成减伤护幕）
    const existingOrbs = this.enemies.filter(o => !o.dead && o.bossOrb && o.parentBossId === boss.id);
    if (existingOrbs.length > 0) {
      this.rings.push({ x: boss.x, y: boss.y, r: 24, max: 190, life: .55, color: '#5ce8c2' });
      return existingOrbs;
    }
    const orbHp = Math.max(45, Math.round(boss.maxHp * .085));
    const totalOrbs = boss.enraged ? 4 : 3;
    const spawnedOrbs = [];
    for (let oi = 0; oi < totalOrbs; oi++) {
      const oa = boss.age * 1.85 + (oi / totalOrbs) * TAU;
      const orb = {
        id: ++this.enemyId,
        kind: 'boss_orb',
        bossOrb: true,
        parentBossId: boss.id,
        orbIndex: oi,
        orbTotal: totalOrbs,
        x: boss.x + Math.cos(oa) * 78,
        y: boss.y + Math.sin(oa) * 78,
        r: 15,
        hp: orbHp,
        maxHp: orbHp,
        speed: 0,
        damage: boss.damage * .65,
        xp: 18,
        crestColor: '#5ce8c2',
        age: boss.age,
        flash: 0,
        slow: 0,
        orbitHit: 0,
        attack: 1.4 + oi * .55,
        telegraph: 0,
      };
      this.enemies.push(orb);
      spawnedOrbs.push(orb);
    }
    boss.orbShieldActive = true;
    this.float(boss.x, boss.y - boss.r - 12, boss.enraged ? '❖ 四象神罚星核!' : '❖ 神罚护法星核!', '#5ce8c2', true);
    return spawnedOrbs;
  }

  /** 触发首领半血「二阶蚀日狂暴」状态：释放绯金震波、提升移速并立即刷新强化版第 4+ 阶血脉绝技。 */
  triggerBossOverdrive(boss) {
    if (!boss || boss.dead || boss.enraged) return;
    boss.enraged = true;
    boss.speed *= 1.14;
    if (boss.stage >= 4 && (boss.vulnerableTimer || 0) <= 0) {
      boss.specialTimer = Math.min(boss.specialTimer ?? 1, .25);
    }
    this.rings.push({ x: boss.x, y: boss.y, r: 22, max: 195, life: .65, color: '#ff4d6d' });
    this.rings.push({ x: boss.x, y: boss.y, r: 12, max: 145, life: .48, color: '#ffd452' });
    this.puff(boss.x, boss.y, '#ff5e78', 14, 130);
    this.float(boss.x, boss.y - boss.r - 16, '✹ 二阶蚀日狂暴!', '#ff6b81', true);
    this.cb.onEvent?.({ type: 'boss-enrage', title: `${boss.name} · 二阶蚀日狂暴`, text: '首领生命跌破半数，蚀日日冕觉醒，攻势与血脉绝技进入二阶形态。' });
    this.emitHud();
  }

  /** 在非每日试炼模式下于战场生成一枚可拾取的 3D/2D 星界圣物道具（高阶星章优先补齐未点亮的共鸣圣物）。 */
  spawnRelic(forcedKind, atX, atY, options = {}) {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.relicRng || this.podRng || this.fxRng;
    let spec = null;
    if (forcedKind) {
      spec = getAstralFieldRelic(forcedKind);
    } else if ((this.chapter || 1) >= 4 && this.relicVault) {
      const uncollected = ASTRAL_FIELD_RELICS.filter(r => !(this.relicVault[r.id] > 0));
      if (uncollected.length > 0 && rng() < .72) {
        spec = uncollected[Math.floor(rng() * uncollected.length)];
      }
    }
    if (!spec) spec = ASTRAL_FIELD_RELICS[Math.floor(rng() * ASTRAL_FIELD_RELICS.length)];
    const ascended = Boolean(options.ascended);
    const a = rng() * TAU, dist = 135 + rng() * 95;
    const rx = typeof atX === 'number' ? atX : this.player.x + Math.cos(a) * dist;
    const ry = typeof atY === 'number' ? atY : this.player.y + Math.sin(a) * dist;
    const relic = {
      id: ++this.relicId,
      kind: spec.id,
      name: ascended ? `真·${spec.name}` : spec.name,
      color: spec.color,
      accent: spec.accent,
      summary: spec.summary,
      ascended,
      x: rx,
      y: ry,
      r: ascended ? 22 : 20,
      age: 0,
      life: ascended ? 44 : 36,
      collected: false,
    };
    if (!this.relics) this.relics = [];
    this.relics.push(relic);
    this.rings.push({ x: rx, y: ry, r: 8, max: ascended ? 96 : 76, life: .55, color: spec.color });
    this.cb.onEvent?.({ type: 'relic', title: `${ascended ? '星神遗物降临' : '圣物降临'} · ${relic.name}`, text: spec.summary });
    this.emitHud();
    return relic;
  }

  /** 拾取并激活战场星界圣物，累计星神遗物共鸣账本并触发对应圣物神迹与共鸣树进阶。 */
  collectRelic(relic) {
    if (!relic || relic.collected || !this.player) return false;
    relic.collected = true;
    this.relicsCollected = (this.relicsCollected || 0) + 1;
    if (!this.relicVault) {
      this.relicVault = { star_blade: 0, chrono_hourglass: 0, aurora_plume: 0, nova_chalice: 0, thunder_drum: 0, dragon_seal: 0 };
    }
    const gain = relic.ascended ? 2 : 1;
    this.relicVault[relic.kind] = (this.relicVault[relic.kind] || 0) + gain;
    const nextRes = this.syncRelicResonance(true);
    const br = nextRes?.branches || {};
    this.score += relic.ascended ? 560 : 360;
    const p = this.player;
    this.rings.push({ x: relic.x, y: relic.y, r: 14, max: 230, life: .85, color: relic.color || '#ffd468' });
    this.puff(relic.x, relic.y, relic.color || '#ffd468', 18, 125);

    if (relic.kind === 'star_blade') {
      const dur = br.imperial_armory >= 1 ? 16 : 12;
      this.relicBladeTimer = Math.max(this.relicBladeTimer || 0, dur);
      const dmg = this.stats.damage * 2.35;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        this.shots.push({ x: p.x, y: p.y - 7, vx: Math.cos(a) * 580, vy: Math.sin(a) * 580, damage: dmg, crit: true, r: this.stats.shotSize * 1.3, life: .95, pierce: 3, hits: new Set(), angle: a, heroId: this.characterId });
      }
      this.float(p.x, p.y - 38, `✦ 星陨圣剑 ${dur}s!`, '#ffd468', true);
    } else if (relic.kind === 'chrono_hourglass') {
      this.skillCooldown = 0;
      this.dashCooldown = 0;
      this.enemyShots = this.enemyShots.filter(b => distance(b, p) > 280);
      for (const e of this.enemies) if (!e.dead) {
        e.slow = Math.max(e.slow || 0, 4.5);
        e.slowFactor = Math.min(e.slowFactor || 1, .22);
      }
      this.float(p.x, p.y - 38, '⏳ 时空凝滞 · 战技刷新!', '#7ee8ff', true);
    } else if (relic.kind === 'aurora_plume') {
      const dur = br.aurora_sanctuary >= 1 ? 16 : 12;
      this.relicPlumeTimer = Math.max(this.relicPlumeTimer || 0, dur);
      p.invincible = Math.max(p.invincible, 1.0);
      this.float(p.x, p.y - 38, `↗ 极光灵羽 ${dur}s!`, '#64f0c8', true);
    } else if (relic.kind === 'thunder_drum') {
      const dur = br.chrono_tempest >= 1 ? 16 : 12;
      this.relicDrumTimer = Math.max(this.relicDrumTimer || 0, dur);
      this.relicDrumPulse = 0;
      for (const e of this.enemies) if (!e.dead && distance(e, p) < 240) {
        e.slow = Math.max(e.slow || 0, 1.8);
        e.slowFactor = Math.min(e.slowFactor || 1, .45);
        this.hit(e, this.stats.damage * 1.45 + this.level * 5, true, false);
      }
      this.float(p.x, p.y - 38, `ϟ 九霄雷鼓 ${dur}s!`, '#b892ff', true);
    } else if (relic.kind === 'dragon_seal') {
      const dur = br.imperial_armory >= 1 ? 16 : 12;
      this.relicDragonTimer = Math.max(this.relicDragonTimer || 0, dur);
      this.relicDragonPulse = 0;
      p.invincible = Math.max(p.invincible, .9);
      this.float(p.x, p.y - 38, `✦ 万象龙魂 ${dur}s!`, '#ff9f43', true);
    } else {
      const heal = Math.max(24, Math.round(this.stats.maxHp * .35));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
      this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + 2);
      this.enemyShots.length = 0;
      for (const e of this.enemies) if (!e.dead && distance(e, p) < 280) {
        this.hit(e, this.stats.damage * 2.4 + this.level * 10, true, false);
      }
      this.float(p.x, p.y - 38, `❖ 超新星圣杯 +${heal}!`, '#ff86c8', true);
    }
    this.chord([587.33, 739.99, 880, 1174.66], .3, 'triangle', .032);
    this.cb.onEvent?.({ type: 'story', title: `圣物觉醒 · ${relic.name}`, text: relic.summary });
    this.emitHud();
    return true;
  }

  /** 在非每日试炼模式下于玩家外围生成一座星界奇遇圣坛。 */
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
  /** 激活玩家踏入的星界圣坛，赋予即时圣坛增益、185px 破盾脉波、本局永久圣坛圣印，并在集齐三类圣印时觉醒曜星三圣冕。 */
  activateShrine(shrine) {
    if (!shrine || shrine.used || !this.player) return false;
    shrine.used = true;
    const p = this.player;
    this.shrinesActivated = (this.shrinesActivated || 0) + 1;
    if (!this.visitedShrineKinds) this.visitedShrineKinds = new Set();
    const canonKind = shrine.kind === 'frenzy' || shrine.kind === 'radiance' ? shrine.kind : 'wealth';
    const firstImprint = this.mode !== 'daily' && !this.visitedShrineKinds.has(canonKind);
    if (this.mode !== 'daily') this.visitedShrineKinds.add(canonKind);
    const blessing = getShrineElementalBlessing(canonKind);
    if (firstImprint && canonKind === 'radiance') {
      this.rebuildStats(blessing.maxHpBonus);
    }
    this.rings.push({ x: shrine.x, y: shrine.y, r: 16, max: 210, life: .82, color: shrine.color || '#ffe27a' });
    this.puff(shrine.x, shrine.y, shrine.color || '#ffe27a', 18, 120);
    if (this.mode !== 'daily') {
      this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, shrine) > 185);
      const wardBurst = (this.stats.damage * 1.65 + this.level * 6) * 1.8;
      for (const foe of this.enemies) {
        if (foe.dead || distance(foe, shrine) > 185) continue;
        if (foe.boss && (foe.wardHp || 0) > 0) this.damageBossElementalWard(foe, wardBurst, blessing.element, false);
        if ((foe.championWardHp || 0) > 0) this.damageChampionWard(foe, wardBurst, blessing.element, false);
        if (canonKind === 'frenzy') {
          foe.shockTimer = Math.max(foe.shockTimer || 0, 2.2);
          foe.slow = Math.max(foe.slow || 0, 1.4);
          foe.slowFactor = Math.min(foe.slowFactor || 1, .56);
        } else if (canonKind === 'radiance') {
          foe.elemVulnTimer = Math.max(foe.elemVulnTimer || 0, 3.0);
        } else {
          foe.drenchedTimer = Math.max(foe.drenchedTimer || 0, 2.4);
          foe.chillTimer = Math.max(foe.chillTimer || 0, 2.0);
        }
      }
    }
    if (canonKind === 'frenzy') {
      this.frenzyTimer = Math.max(this.frenzyTimer || 0, 10);
      this.float(p.x, p.y - 36, firstImprint ? 'ϟ 星怒战印烙刻 · 攻速狂飙!' : 'ϟ 星怒狂飙 10s!', '#ffb84d', true);
      this.chord([440, 554.37, 659.25, 880], .26, 'sawtooth', .026);
      this.cb.onEvent?.({ type: 'evolution', text: 'ϟ 星怒圣坛共鸣 · 10秒攻速翻倍并烙印永久射速暴击圣印' });
    } else if (canonKind === 'radiance') {
      const heal = Math.max(18, Math.round(this.stats.maxHp * .45));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + 1);
      p.invincible = Math.max(p.invincible, .9);
      this.float(p.x, p.y - 36, firstImprint ? `❖ 星泉圣印 +${heal} 生命上限突破!` : `+${heal} 星泉圣盾!`, '#6ef2c5', true);
      this.chord([523.25, 659.25, 783.99, 987.77], .28, 'triangle', .028);
      this.cb.onEvent?.({ type: 'evolution', text: '❖ 星泉圣坛赐福 · 回复生命、凝结圣盾并烙印永久生命圣印' });
    } else {
      for (const gem of this.gems) gem.attracted = true;
      this.xpBoostTimer = Math.max(this.xpBoostTimer || 0, 12);
      for (let i = 0; i < 6; i++) {
        const ga = (i / 6) * TAU;
        this.gems.push({ x: shrine.x + Math.cos(ga) * 28, y: shrine.y + Math.sin(ga) * 28, value: 9 + Math.floor(this.level * 1.5), rare: true, attracted: true });
      }
      this.float(p.x, p.y - 36, firstImprint ? '✦ 聚星天印烙刻 · 金星喷涌!' : '✦ 聚星喷涌!', '#7ad8ff', true);
      this.chord([587.33, 739.99, 880, 1174.66], .28, 'sine', .030);
      this.cb.onEvent?.({ type: 'evolution', text: '✦ 聚星圣坛绽放 · 全屏吸星并烙印永久移速反应圣印' });
    }
    if (this.mode !== 'daily' && !this.shrineTrinityAwakened && this.visitedShrineKinds.size >= ASTRAL_SHRINE_TRINITY.requiredKinds) {
      this.triggerShrineTrinityBenediction();
    }
    this.emitHud();
    return true;
  }

  /** 集齐星怒、星泉、聚星全部三类圣坛圣印后觉醒曜星三圣冕，唤醒 3 枚环轨 3D 三圣棱晶卫星并刷新主动战技。 */
  triggerShrineTrinityBenediction() {
    if (this.mode === 'daily' || this.shrineTrinityAwakened || !this.player) return false;
    this.shrineTrinityAwakened = true;
    this.trinityPulseTimer = 0.45;
    const p = this.player;
    this.bonusBones = (this.bonusBones || 0) + ASTRAL_SHRINE_TRINITY.bonusBones;
    const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
    this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + ASTRAL_SHRINE_TRINITY.aegisBonus);
    this.skillCooldown = 0;
    this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > 250);
    const sovWardBreak = (this.stats.damage * 2.2 + this.level * 8) * 2.4;
    for (const foe of this.enemies) {
      if (foe.dead || distance(foe, p) > 260) continue;
      if (foe.boss && (foe.wardHp || 0) > 0) this.damageBossElementalWard(foe, sovWardBreak, 'thunder', true);
      if ((foe.championWardHp || 0) > 0) this.damageChampionWard(foe, sovWardBreak, 'thunder', true);
      foe.elemVulnTimer = Math.max(foe.elemVulnTimer || 0, 4.0);
    }
    this.rings.push({ x: p.x, y: p.y, r: 22, max: 275, life: .92, color: ASTRAL_SHRINE_TRINITY.color });
    this.float(p.x, p.y - 52, `${ASTRAL_SHRINE_TRINITY.glyph} ${ASTRAL_SHRINE_TRINITY.shortTag}觉醒!`, ASTRAL_SHRINE_TRINITY.color, true);
    this.cb.onEvent?.({ type: 'evolution', title: ASTRAL_SHRINE_TRINITY.name, text: ASTRAL_SHRINE_TRINITY.summary });
    return true;
  }

  /** 讨伐元素冠冕统领后夺取对应的四象冠冕战利魂印；集齐全部 4 枚不同魂印后觉醒四象冠冕统御。 */
  grantChampionTrophySigil(affixId) {
    if (this.mode === 'daily' || !this.player) return null;
    if (!this.championSigils) this.championSigils = new Set();
    const spec = getChampionTrophySigil(affixId);
    const isNew = !this.championSigils.has(spec.id);
    if (isNew) {
      this.championSigils.add(spec.id);
      if (spec.maxHpBonus) {
        this.rebuildStats(spec.maxHpBonus);
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + spec.maxHpBonus);
      }
      this.float(this.player.x, this.player.y - 44, `${spec.glyph} 夺取${spec.shortTag}!`, spec.color, true);
    }
    if (!this.championRegaliaAwakened && this.championSigils.size >= CHAMPION_GRAND_REGALIA.requiredSigils) {
      this.championRegaliaAwakened = true;
      this.bonusBones = (this.bonusBones || 0) + CHAMPION_GRAND_REGALIA.bonusBones;
      const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
      this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + CHAMPION_GRAND_REGALIA.aegisBonus);
      this.rings.push({ x: this.player.x, y: this.player.y, r: 24, max: 285, life: .95, color: CHAMPION_GRAND_REGALIA.color });
      this.float(this.player.x, this.player.y - 58, `${CHAMPION_GRAND_REGALIA.glyph} ${CHAMPION_GRAND_REGALIA.shortTag}觉醒!`, CHAMPION_GRAND_REGALIA.color, true);
      this.cb.onEvent?.({ type: 'evolution', title: CHAMPION_GRAND_REGALIA.name, text: CHAMPION_GRAND_REGALIA.summary });
    }
    return spec;
  }
  /** 在非每日试炼模式下生成可击破或靠近开启的流星礼匣。 */
  spawnMeteorPod() {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.podRng || this.fxRng;
    const a = rng() * TAU, dist = 165 + rng() * 110;
    const maxHp = 45 + this.level * 12;
    const pod = { id: ++this.podId, x: this.player.x + Math.cos(a) * dist, y: this.player.y + Math.sin(a) * dist, r: 20, hp: maxHp, maxHp, age: 0, life: 32, flash: 0, opened: false };
    this.pods.push(pod);
    this.rings.push({ x: pod.x, y: pod.y, r: 8, max: 72, life: .45, color: '#ff94c8' });
    this.cb.onEvent?.({ type: 'pod', text: '◈ 流星礼匣坠落 · 靠近或攻击即可开启高阶金星奖励' });
    this.emitHud();
    return pod;
  }
  /** 开启流星礼匣，奖励额外积分、5 颗高阶金星、回血爱心，并唤醒 16 秒双元素 3D 浮游翼炮护航。 */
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
    if (this.mode !== 'daily') this.spawnPodWingmanDrone();
    this.float(pod.x, pod.y - 26, '◈ 星匣浮游炮 +250!', '#ffe27a', true);
    this.chord([659.25, 830.61, 987.77, 1318.51], .28, 'triangle', .030);
    this.cb.onEvent?.({ type: 'evolution', text: '◈ 流星礼匣开启 · 掉落 5 颗高阶金星、甜心并唤醒 16 秒浮游翼炮' });
    this.emitHud();
    return true;
  }

  /** 唤醒一架环身巡航 16 秒的双元素 3D 星匣浮游翼炮（最多同时维持 2 架编队，超出时刷新最旧翼炮时长）。 */
  spawnPodWingmanDrone() {
    if (this.mode === 'daily' || !this.player) return null;
    if (!this.podDrones) this.podDrones = [];
    if (this.podDrones.length >= 2) {
      this.podDrones[0].life = 16;
      this.dronesDeployed = (this.dronesDeployed || 0) + 1;
      return this.podDrones[0];
    }
    const heroEl = getHeroElementProfile(this.characterId);
    const fam = this.familiarSpec || getHeroFamiliarSpirit(this.characterId);
    const dr = {
      id: ++this.podDroneId,
      x: this.player.x + 44,
      y: this.player.y,
      color: heroEl.color || '#7ef9ff',
      accent: fam?.color || '#ffe278',
      age: 0,
      life: 16,
      maxLife: 16,
      fireTimer: 0.25,
      shotsFired: 0,
    };
    this.podDrones.push(dr);
    this.dronesDeployed = (this.dronesDeployed || 0) + 1;
    return dr;
  }

  /** 处理首次踏足新星域的开图奖励（+8 骨片、回复 10% 最大生命、+150 积分、-2 秒战技冷却）与 3/5/8 域八荒巡星里程碑晋升。 */
  handleBiomeFirstDiscovery(biome) {
    if (this.mode === 'daily' || !this.player || !biome) return null;
    const p = this.player;
    this.bonusBones = (this.bonusBones || 0) + 8;
    this.score = (this.score || 0) + 150;
    this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - 2.0);
    const maxHp = Math.max(1, this.stats?.maxHp || p.hp || 100);
    const heal = Math.max(8, Math.round(maxHp * .10));
    p.hp = Math.min(maxHp, p.hp + heal);
    this.rings.push({ x: p.x, y: p.y, r: 16, max: 165, life: .58, color: biome.color || '#7ee8ff' });
    this.float(p.x, p.y - 44, `◈ 踏足${biome.name} +8骨片!`, biome.color || '#7ee8ff', true);

    const ms = evaluateExpeditionMilestone(this.visitedBiomes);
    if (ms && ms.tier > (this.expeditionTier || 0)) {
      this.expeditionTier = ms.tier;
      const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
      if (ms.tier === 2) {
        this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + 1);
        if ((this.nexuses || []).filter(nx => !nx.used).length < 2) this.spawnElementalNexus();
      } else if (ms.tier === 3) {
        this.bonusBones = (this.bonusBones || 0) + 25;
        this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + 2);
      }
      this.rings.push({ x: p.x, y: p.y, r: 22, max: 270, life: .86, color: ms.color });
      this.float(p.x, p.y - 56, `${ms.glyph} ${ms.name}!`, ms.color, true);
      this.cb.onEvent?.({ type: 'evolution', title: `八荒巡星突破 · ${ms.name}`, text: ms.summary });
    }
    return ms;
  }
  /** 在非每日试炼模式下生成可驻足占领充能的符文方尖碑事件圈。 */
  spawnObelisk() {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.shrineRng || this.fxRng;
    const a = rng() * TAU, dist = 215 + rng() * 110;
    const wx = this.player.x + Math.cos(a) * dist, wy = this.player.y + Math.sin(a) * dist;
    const biome = getWorldBiome(wx, wy);
    const ob = { id: ++this.obeliskId, x: wx, y: wy, r: 76, progress: 0, active: false, biomeId: biome.id, color: biome.color, biomeName: biome.name, age: 0, life: 36, done: false };
    if (!this.obelisks) this.obelisks = [];
    this.obelisks.push(ob);
    this.cb.onEvent?.({ type: 'obelisk', text: `▲ 符文方尖碑显现 · 入圈占领赢 +15 骨片并唤醒守护星塔` });
    this.emitHud();
    return ob;
  }
  /** 完成符文方尖碑占领充能，释放冲击波、奖励真实骨片与狂飙火力，并在原地唤醒 20 秒星域 3D 守护星灵哨塔。 */
  completeObelisk(ob) {
    if (!ob || ob.done || !this.player) return false;
    ob.done = true; ob.progress = 1;
    const bones = this.characterId === 'corsair' ? 18 : 15;
    this.bonusBones = (this.bonusBones || 0) + bones;
    this.score += 320;
    this.frenzyTimer = Math.max(this.frenzyTimer || 0, 6);
    this.rings.push({ x: ob.x, y: ob.y, r: 16, max: 240, life: .82, color: ob.color || '#7ee8ff' });
    this.puff(ob.x, ob.y, ob.color || '#7ee8ff', 20, 130);
    for (const e of this.enemies) if (!e.dead && distance(e, ob) < 235) {
      this.hit(e, this.stats.damage * 2.5 + this.level * 12, true, false);
    }
    for (let i = 0; i < 6; i++) {
      const ga = (i / 6) * TAU;
      this.gems.push({ x: ob.x + Math.cos(ga) * 26, y: ob.y + Math.sin(ga) * 26, value: 10 + this.level * 2, rare: true, attracted: true });
    }
    const biomeId = ob.biomeId || getWorldBiome(ob.x, ob.y).id;
    const turret = this.spawnGuardianTurret(biomeId, ob.x, ob.y);
    this.float(ob.x, ob.y - 34, `▲ ${turret ? turret.shortTag : '方尖碑共鸣'} +${bones}骨片!`, '#ffe27a', true);
    this.chord([523.25, 659.25, 783.99, 1046.5], .3, 'triangle', .032);
    this.cb.onEvent?.({ type: 'evolution', text: `▲ 符文方尖碑占领完成 · 收获 +${bones} 骨片并唤醒「${turret ? turret.name : '守护星塔'}」` });
    this.emitHud();
    return true;
  }

  /** 在指定世界坐标部署一座驻守 20 秒的所在星域专属 3D 守护星灵哨塔。 */
  spawnGuardianTurret(biomeId = 'sanctuary', x = 0, y = 0) {
    if (this.mode === 'daily' || !this.player) return null;
    const spec = getBiomeGuardianTurret(biomeId);
    if (!this.turrets) this.turrets = [];
    const tr = {
      id: ++this.turretId,
      kind: spec.id,
      biomeId: spec.biomeId,
      name: spec.name,
      shortTag: spec.shortTag,
      element: spec.element,
      glyph: spec.glyph,
      color: spec.color,
      accent: spec.accent,
      x,
      y,
      r: 22,
      aimAngle: 0,
      age: 0,
      life: spec.duration || 20,
      maxLife: spec.duration || 20,
      fireTimer: 0.35,
      shotsFired: 0,
      expired: false,
    };
    this.turrets.push(tr);
    if (this.turrets.length > 3) this.turrets.shift();
    this.turretsDeployed = (this.turretsDeployed || 0) + 1;
    return tr;
  }

  /** 在第 4+ 高阶星章（非每日试炼）于战场外围生成一座可踏入缔约的 3D/2D 深空星门契约。 */
  spawnCovenantGate(forcedKind, atX, atY) {
    if (this.mode === 'daily' || !this.player || (this.chapter || 1) < 4) return null;
    const rng = this.covenantRng || this.shrineRng || this.fxRng;
    const spec = forcedKind
      ? getAstralCovenantTrial(forcedKind)
      : ASTRAL_COVENANT_TRIALS[Math.floor(rng() * ASTRAL_COVENANT_TRIALS.length)];
    const a = rng() * TAU, dist = 175 + rng() * 95;
    const gx = typeof atX === 'number' ? atX : this.player.x + Math.cos(a) * dist;
    const gy = typeof atY === 'number' ? atY : this.player.y + Math.sin(a) * dist;
    const gate = {
      id: ++this.covenantGateId,
      kind: spec.id,
      name: spec.name,
      shortTag: spec.shortTag,
      color: spec.color,
      accent: spec.accent,
      duration: spec.duration,
      riskText: spec.riskText,
      rewardText: spec.rewardText,
      x: gx,
      y: gy,
      r: 26,
      age: 0,
      life: 34,
      used: false,
    };
    if (!this.covenantGates) this.covenantGates = [];
    this.covenantGates.push(gate);
    this.rings.push({ x: gx, y: gy, r: 10, max: 96, life: .55, color: spec.color });
    this.cb.onEvent?.({ type: 'shrine', title: `星门契约降临 · ${spec.name}`, text: `${spec.riskText} → ${spec.rewardText}` });
    this.emitHud();
    return gate;
  }

  /** 踏入深空星门缔结高风险祝福试炼契约，开启 14 秒试炼倒计时并触发契约专属险境。 */
  activateCovenantGate(gate) {
    if (!gate || gate.used || this.activeCovenant || !this.player || this.mode === 'daily') return false;
    gate.used = true;
    const spec = getAstralCovenantTrial(gate.kind);
    this.activeCovenant = {
      id: spec.id,
      name: spec.name,
      shortTag: spec.shortTag,
      color: spec.color,
      accent: spec.accent,
      duration: spec.duration,
      remaining: spec.duration,
      riskText: spec.riskText,
      rewardText: spec.rewardText,
    };
    this.covenantHazardTick = 1.6;
    if (spec.id === 'eclipse_aegis') {
      for (let i = 0; i < 3; i++) {
        const foe = this.spawnEnemy(i === 0 ? 'sentinel' : i === 1 ? 'valkyrie' : 'wraith');
        if (foe) {
          foe.elite = true;
          foe.hp *= 1.35;
          foe.maxHp = foe.hp;
        }
      }
    }
    this.rings.push({ x: gate.x, y: gate.y, r: 16, max: 230, life: .75, color: spec.color });
    this.float(this.player.x, this.player.y - 44, `❖ 缔结${spec.name} (${spec.duration}s)!`, spec.color, true);
    this.chord([440, 554.37, 659.25, 880], .28, 'triangle', .032);
    this.cb.onEvent?.({ type: 'story', title: `试炼开启 · ${spec.name}`, text: spec.riskText });
    this.emitHud();
    return true;
  }

  /** 圆满完成 14 秒深空星门试炼契约，授予本局永久属性突破、骨片圣物或全遗物共鸣脉充能。 */
  completeActiveCovenant() {
    const cov = this.activeCovenant;
    if (!cov || !this.player) return false;
    this.activeCovenant = null;
    this.covenantsCompleted = (this.covenantsCompleted || 0) + 1;
    if (!this.covenantStacks) this.covenantStacks = { crimson_hunt: 0, eclipse_aegis: 0, void_singularity: 0 };
    this.covenantStacks[cov.id] = Math.min(3, (this.covenantStacks[cov.id] || 0) + 1);
    this.score += 620;
    const p = this.player;
    p.invincible = Math.max(p.invincible, 1.1);

    if (cov.id === 'crimson_hunt') {
      this.bonusBones = (this.bonusBones || 0) + 18;
      this.spawnRelic(undefined, p.x + 26, p.y);
      this.float(p.x, p.y - 46, '❖ 血月契成 · 永伤+16% & 圣物!', cov.color, true);
    } else if (cov.id === 'eclipse_aegis') {
      this.rebuildStats(26);
      const heal = Math.max(26, Math.round(this.stats.maxHp * .30));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      const maxAegis = this.hyperDuets?.has('celestial_bastion') ? 6 : 5;
      this.aegisCharges = Math.min(maxAegis, (this.aegisCharges || 0) + 2);
      if (this.relicVault) {
        this.relicVault.star_blade = (this.relicVault.star_blade || 0) + 1;
        this.relicVault.chrono_hourglass = (this.relicVault.chrono_hourglass || 0) + 1;
        this.relicVault.aurora_plume = (this.relicVault.aurora_plume || 0) + 1;
        this.syncRelicResonance(true);
      }
      this.float(p.x, p.y - 46, '❖ 蚀日契成 · 生命上限+26 & 三脉+1!', cov.color, true);
    } else {
      this.enemyShots.length = 0;
      for (const e of this.enemies) if (!e.dead && distance(e, p) < 320) {
        this.hit(e, this.stats.damage * 2.7 + this.level * 10, true, false);
      }
      for (const g of this.gems) g.attracted = true;
      this.float(p.x, p.y - 46, '❖ 奇点契成 · 暴击+8% & 攻速+12%!', cov.color, true);
    }
    this.rings.push({ x: p.x, y: p.y, r: 20, max: 310, life: .9, color: cov.color });
    this.chord([523.25, 659.25, 783.99, 1046.5, 1318.5], .34, 'triangle', .034);
    this.cb.onEvent?.({ type: 'evolution', title: `契约圆满 · ${cov.name}`, text: cov.rewardText });
    this.emitHud();
    return true;
  }

  /** 在非每日试炼模式下刷出限时逃跑的高价值黄金盗宝骨灵。 */
  spawnTreasureGoblin() {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.podRng || this.fxRng;
    const a = rng() * TAU, dist = 210 + rng() * 90;
    const hp = 56 + this.level * 16;
    const gob = { id: ++this.enemyId, kind: 'goblin', goblin: true, name: '黄金盗宝骨灵', x: this.player.x + Math.cos(a) * dist, y: this.player.y + Math.sin(a) * dist, r: 16, hp, maxHp: hp, speed: 146, damage: 0, xp: 18, age: 0, life: 20, flash: 0, slow: 0, telegraph: 0, orbitHit: 0 };
    this.enemies.push(gob);
    this.cb.onEvent?.({ type: 'goblin', text: '♛ 黄金盗宝骨灵出没 · 追猎赢 +20 骨片并刷新战技' });
    this.tone(740, .14, 'triangle', .03, 1180);
    this.emitHud();
    return gob;
  }

  /** 锁定射程内最近敌人并发射对应英雄专属制式飞弹（支持星陨圣剑与极光灵羽圣物加成）。 */
  fire() {
    const targets = this.enemies.filter(e => !e.dead && distance(e, this.player) < this.stats.range).sort((a, b) => distance(a, this.player) - distance(b, this.player));
    if (!targets.length) { this.fireTimer = .12; return; }
    const frenzy = this.frenzyTimer > 0;
    const phenomId = this.mode !== 'daily' && this.celestialEvent && this.celestialTimer > 0 ? this.celestialEvent.id : '';
    const biome = this.mode !== 'daily' ? getWorldBiome(this.player.x, this.player.y) : WORLD_BIOMES.sanctuary;
    const res = this.mode !== 'daily' ? this.relicResonance : null;
    const resBr = res?.branches || {};
    const imperialDmgMul = resBr.imperial_armory >= 2 ? 1.32 : resBr.imperial_armory >= 1 ? 1.18 : 1;
    const pantheonDmgMul = res?.pantheon ? 1.24 : 1;
    const imperialPierceBonus = resBr.imperial_armory >= 1 ? 1 : 0;
    const auroraCritBonus = resBr.aurora_sanctuary >= 1 ? .12 : 0;
    const covStacks = this.mode !== 'daily' && this.covenantStacks ? this.covenantStacks : { crimson_hunt: 0, void_singularity: 0 };
    const covDmgMul = 1 + (covStacks.crimson_hunt || 0) * .16;
    const covCritBonus = (covStacks.void_singularity || 0) * .08;
    const forgeDmgMul = this.mode !== 'daily' && biome.id === 'forge' ? 1.15 : 1;
    const phenomDmgMul = phenomId === 'supernova_crest' ? 1.18 : 1;
    const bladeDmgMul = this.relicBladeTimer > 0 ? 1.35 : 1;
    const apotheosisDmgMul = this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1;
    const expMilestone = this.mode !== 'daily' ? evaluateExpeditionMilestone(this.visitedBiomes) : null;
    const expDmgMul = expMilestone ? expMilestone.damageMul : 1;
    const comboTier = this.mode !== 'daily' ? evaluateComboTempoTier(this.combo) : null;
    const trinityDmgMul = this.mode !== 'daily' && this.shrineTrinityAwakened ? ASTRAL_SHRINE_TRINITY.damageMul : 1;
    const sigilDmgMul = (this.mode !== 'daily' && this.championSigils?.has('solar_sovereign') ? 1.12 : 1)
      * (this.mode !== 'daily' && this.championRegaliaAwakened ? CHAMPION_GRAND_REGALIA.damageMul : 1);
    const totalDmgMul = forgeDmgMul * phenomDmgMul * bladeDmgMul * imperialDmgMul * pantheonDmgMul * covDmgMul * apotheosisDmgMul * expDmgMul * trinityDmgMul * sigilDmgMul;
    const activeInfusionElem = this.mode !== 'daily' && this.nexusInfusion && this.nexusInfusion.remaining > 0 ? this.nexusInfusion.element : '';
    const bladePierceBonus = this.relicBladeTimer > 0 ? 1 : 0;
    const forgeCritBonus = this.mode !== 'daily' && biome.id === 'forge' ? .06 : 0;
    const plumeCritBonus = this.relicPlumeTimer > 0 ? .22 : 0;
    const eclipseCritBonus = phenomId === 'chrono_eclipse' ? .15 : 0;
    const boneStorm = this.evolutions.has('bone');
    const starLanceEvo = this.evolutions.has('lance');
    const galaxyEvo = this.evolutions.has('galaxy');
    const shotRadius = this.stats.shotSize * (galaxyEvo ? 1.2 : 1);
    const lancePierceBonus = starLanceEvo ? 2 : 0;
    const tempestCritBonus = this.hyperDuets?.has('tempest_judgment') ? .24 : 0;
    const critMult = (starLanceEvo ? 2.55 : 2.2) + (res?.pantheon ? .35 : 0) + tempestCritBonus;
    const count = 1 + this.upgrades.multishot + (boneStorm ? 2 : 0);
    const reflexCritBonus = this.mode !== 'daily' && (this.astralReflexTimer || 0) > 0 ? .24 : 0;
    const comboCritBonus = comboTier ? comboTier.critBonus : 0;
    const shrineSigilCritBonus = (this.mode !== 'daily' && this.visitedShrineKinds?.has('frenzy') ? .05 : 0)
      + (this.mode !== 'daily' && this.championSigils?.has('thunder_sovereign') ? .08 : 0);
    const critChance = Math.min(.98, this.stats.crit + forgeCritBonus + plumeCritBonus + eclipseCritBonus + auroraCritBonus + covCritBonus + reflexCritBonus + comboCritBonus + shrineSigilCritBonus + (frenzy ? .28 : 0));
    this.fireCount = (this.fireCount || 0) + 1;
    for (let n = 0; n < count; n++) {
      const target = targets[n % targets.length], d = distance(target, this.player) || 1;
      const crit = this.rng() < critChance;
      this.shots.push({
        x: this.player.x,
        y: this.player.y - 7,
        vx: (target.x - this.player.x) / d * 540,
        vy: (target.y - this.player.y) / d * 540,
        damage: this.stats.damage * totalDmgMul * (crit ? critMult : 1),
        crit,
        boneStorm,
        r: shotRadius,
        life: this.stats.range / 540 + .15,
        pierce: this.upgrades.pierce + bladePierceBonus + lancePierceBonus + imperialPierceBonus,
        hits: new Set(),
        angle: Math.atan2(target.y - this.player.y, target.x - this.player.x),
        heroId: this.characterId,
        infusionElem: activeInfusionElem,
      });
    }
    if (starLanceEvo && this.fireCount % 3 === 0) {
      const prime = targets[0], pd = distance(prime, this.player) || 1;
      const ang = Math.atan2(prime.y - this.player.y, prime.x - this.player.x);
      this.shots.push({
        x: this.player.x,
        y: this.player.y - 7,
        vx: ((prime.x - this.player.x) / pd) * 720,
        vy: ((prime.y - this.player.y) / pd) * 720,
        damage: this.stats.damage * totalDmgMul * 2.85,
        crit: true,
        starLance: true,
        boneStorm,
        r: shotRadius * 1.55,
        life: (this.stats.range * 1.35) / 720 + .2,
        pierce: 12,
        hits: new Set(),
        angle: ang,
        heroId: this.characterId,
      });
    }
    const chronoHasteMul = resBr.chrono_tempest >= 2 ? 1.18 : 1;
    const covHasteMul = 1 + (covStacks.void_singularity || 0) * .12;
    const marketHasteDiv = (this.mode !== 'daily' && biome.id === 'market' ? 1.10 : 1) * (phenomId === 'supernova_crest' ? 1.18 : 1) * chronoHasteMul * covHasteMul;
    this.fireTimer = (this.stats.interval / marketHasteDiv) * (frenzy ? .465 : 1); this.tone(330 + this.fxRng() * 90, .035, 'triangle', .018, 160);
  }

  /** 在敌方投射物上限内向指定归一化方向发射敌方炸弹、棱镜弹、炽羽回旋刃或暗潮追踪星泡。 */
  enemyBullet(e, nx, ny, speed, extra = {}) {
    if (this.enemyShots.length >= 130) return;
    const elemProfile = getEnemyElementProfile(e.boss ? 'boss' : (e.kind || 'ghost'));
    this.enemyShots.push({
      x: e.x,
      y: e.y,
      originX: e.x,
      originY: e.y,
      ownerId: e.id || 0,
      ownerKind: e.kind || '',
      element: extra.element || elemProfile.id,
      vx: nx * speed,
      vy: ny * speed,
      r: extra.r || (e.boss ? 7 : 6),
      life: extra.life || 5,
      damage: e.damage * .8,
      boss: Boolean(e.boss),
      prism: Boolean(e.kind === 'prism' || extra.prism),
      feather: Boolean(extra.feather),
      vortex: Boolean(extra.vortex),
      spark: Boolean(extra.spark),
      snowball: Boolean(extra.snowball),
      parcel: Boolean(extra.parcel),
      bubble: Boolean(extra.bubble),
      redThread: Boolean(extra.redThread),
      rasengan: Boolean(extra.rasengan),
      fireball: Boolean(extra.fireball),
      shadowOrb: Boolean(extra.shadowOrb),
      windFan: Boolean(extra.windFan),
      psychic: Boolean(extra.psychic),
      gumPunch: Boolean(extra.gumPunch),
      lollipop: Boolean(extra.lollipop),
      acorn: Boolean(extra.acorn),
      konpeito: Boolean(extra.konpeito),
      sakuraPuff: Boolean(extra.sakuraPuff),
      goldNugget: Boolean(extra.goldNugget),
      calciferEmber: Boolean(extra.calciferEmber),
      kameWave: Boolean(extra.kameWave),
      spaciumRay: Boolean(extra.spaciumRay),
      clawBeam: Boolean(extra.clawBeam),
      dragonBall: Boolean(extra.dragonBall),
      curve: Number(extra.curve) || 0,
    });
  }

  /** 结算英雄主武器命中敌人时的专属元素伤害效果（水系潮汐溅射、冰系凝晶缓速、雷系连锁感电、火系日冕灼烧等）。 */
  applyHeroElementalReaction(e, b, dealt, heroElem) {
    if (!e || this.mode === 'daily') return;
    const el = heroElem.id;
    const bLen = Math.hypot(b.vx, b.vy) || 1;
    const dirX = b.vx / bLen, dirY = b.vy / bLen;
    if (el === 'water') {
      e.drenchedTimer = 1.6;
      e.slow = Math.max(e.slow || 0, 1.45);
      e.slowFactor = Math.min(e.slowFactor || 1, .68);
      this.rings.push({ x: e.x, y: e.y, r: 6, max: 46, life: .24, color: '#38bdf8' });
      let splashed = 0;
      for (const other of this.enemies) {
        if (other.dead || other.id === e.id || splashed >= 2) continue;
        if (distance(other, e) < 54) {
          splashed++;
          other.drenchedTimer = 1.2;
          this.hit(other, dealt * .34, false, false);
        }
      }
    } else if (el === 'frost') {
      e.chillTimer = 1.9;
      e.slow = Math.max(e.slow || 0, 1.75);
      e.slowFactor = Math.min(e.slowFactor || 1, .58);
      this.puff(e.x, e.y, '#9eefff', 3, 52);
    } else if (el === 'thunder') {
      e.shockTimer = 1.35;
      const chainTgt = this.enemies.find(o => !o.dead && o.id !== e.id && distance(o, e) < 115);
      if (chainTgt) {
        chainTgt.shockTimer = 1.1;
        this.arcs.push({ ax: e.x, ay: e.y, bx: chainTgt.x, by: chainTgt.y, life: .22, offset: (this.fxRng() - .5) * 18 });
        this.hit(chainTgt, dealt * .36, false, false);
      }
    } else if (el === 'flame') {
      e.burnTimer = Math.max(e.burnTimer || 0, 2.2);
      e.burnDps = Math.max(e.burnDps || 0, dealt * .28);
      if (!e.burnTick || e.burnTick <= 0) e.burnTick = .45;
      this.puff(e.x, e.y, '#ff6b2b', 3, 56);
    } else if (el === 'wind_nature') {
      e.windMarkTimer = 1.6;
      if (!e.boss) { e.x += dirX * 8; e.y += dirY * 8; }
      this.puff(e.x, e.y, '#34d399', 2, 48);
    } else if (el === 'impact') {
      if (!e.boss) { e.x += dirX * 10; e.y += dirY * 10; }
    } else if (el === 'ki_beam') {
      this.rings.push({ x: e.x, y: e.y, r: 5, max: 36, life: .20, color: '#38bdf8' });
    }
  }

  /** 判定并引爆目标敌人身上的六大跨系元素交响复合反应（感电雷潮、融星汽爆、破冰碎晶、烈焰风漩、超载爆轰、星渊坍缩）。 */
  triggerElementalSymphonyReaction(e, incomingElement, baseDamage = 24) {
    if (!e || e.dead || this.mode === 'daily' || (e.reactionCd || 0) > 0) return null;
    const rx = resolveElementalReaction(e, incomingElement);
    if (!rx) return null;
    e.reactionCd = this.apotheosisActive ? 0.24 : 0.45;
    this.reactionCount = (this.reactionCount || 0) + 1;
    if ((this.skillCooldown || 0) > 0) {
      this.skillCooldown = Math.max(0, this.skillCooldown - (this.familiarAscended ? 0.50 : 0.35));
    }
    if (!this.reactionsById) this.reactionsById = {};
    this.reactionsById[rx.id] = (this.reactionsById[rx.id] || 0) + 1;
    this.lastReaction = { id: rx.id, name: rx.name, glyph: rx.glyph, color: rx.color, timer: 3.2 };
    if (!this.reactionBursts) this.reactionBursts = [];
    this.reactionBursts.push({
      id: rx.id,
      x: e.x,
      y: e.y,
      r: rx.radius,
      color: rx.color,
      accent: rx.accent,
      age: 0,
      duration: 0.62,
    });
    if (this.reactionBursts.length > 10) this.reactionBursts.shift();
    this.rings.push({ x: e.x, y: e.y, r: 10, max: rx.radius, life: .42, color: rx.color });
    this.float(e.x, e.y - e.r - 12, `${rx.glyph} ${rx.name}`, rx.color, true);
    if (this.hyperDuets?.has('frostfire_eclipse') && this.player) {
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 1.2);
    }
    const apMul = this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1;
    const convMul = this.grandConvergenceActive ? ELEMENTAL_GRAND_CONVERGENCE.reactionDamageMul : 1;
    const comboRxMul = evaluateComboTempoTier(this.combo)?.reactionMul || 1;
    const expRxMul = (this.expeditionTier || 0) >= 3 ? 1.24 : 1;
    const shrineRxMul = (this.visitedShrineKinds?.has('wealth') ? 1.10 : 1) * (this.shrineTrinityAwakened ? ASTRAL_SHRINE_TRINITY.reactionMul : 1);
    const sigilRxMul = (this.championSigils?.has('solar_sovereign') ? 1.12 : 1) * (this.championRegaliaAwakened ? CHAMPION_GRAND_REGALIA.damageMul : 1);
    const rxDmg = Math.max(8, baseDamage * rx.damageMul * apMul * convMul * comboRxMul * expRxMul * shrineRxMul * sigilRxMul);
    if (e.boss && (e.wardHp || 0) > 0) {
      this.damageBossElementalWard(e, rxDmg, incomingElement, true);
    }
    if ((e.championWardHp || 0) > 0) {
      this.damageChampionWard(e, rxDmg, incomingElement, true);
    }
    if (rx.id === 'electro_surge') {
      const chainTargets = this.enemies.filter(o => !o.dead && o.id !== e.id && distance(o, e) < rx.radius).sort((a, b) => distance(a, e) - distance(b, e)).slice(0, 4);
      for (const o of chainTargets) {
        o.shockTimer = Math.max(o.shockTimer || 0, 1.25);
        this.arcs.push({ ax: e.x, ay: e.y, bx: o.x, by: o.y, life: .24, offset: (this.fxRng() - .5) * 24 });
        this.hit(o, rxDmg, false, false);
      }
    } else if (rx.id === 'melt_vapor') {
      e.chillTimer = 0; e.drenchedTimer = 0;
      this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, e) > rx.radius);
      this.hit(e, rxDmg, true, false);
    } else if (rx.id === 'shatter_prism') {
      e.chillTimer = 0; e.slow = 0;
      this.hit(e, rxDmg, true, false);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + (this.time || 0) * .5;
        this.shots.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 490,
          vy: Math.sin(a) * 490,
          damage: rxDmg * .75,
          crit: false,
          frostShard: true,
          r: Math.max(4, this.stats.shotSize * .85),
          life: .44,
          pierce: 2,
          hits: new Set([e.id]),
          angle: a,
          heroId: 'linxue',
        });
      }
    } else if (rx.id === 'firestorm_cyclone') {
      for (const o of this.enemies) {
        if (o.dead) continue;
        const d = distance(o, e);
        if (d < rx.radius) {
          o.burnTimer = Math.max(o.burnTimer || 0, 2.2);
          o.burnDps = Math.max(o.burnDps || 0, rxDmg * .35);
          if (!o.boss && !o.bossOrb && d > 1) {
            o.x += ((o.x - e.x) / d) * 18;
            o.y += ((o.y - e.y) / d) * 18;
          }
          if (o.id !== e.id) this.hit(o, rxDmg, false, false);
        }
      }
    } else if (rx.id === 'overload_plasma') {
      e.burnTimer = Math.max(0, (e.burnTimer || 0) * .4);
      for (const o of this.enemies) {
        if (o.dead) continue;
        const d = distance(o, e);
        if (d < rx.radius) {
          if (!o.boss && !o.bossOrb && d > 1) {
            o.x += ((o.x - e.x) / d) * 24;
            o.y += ((o.y - e.y) / d) * 24;
          }
          this.hit(o, rxDmg, true, false);
        }
      }
    } else if (rx.id === 'astral_collapse') {
      for (const o of this.enemies) {
        if (o.dead) continue;
        const d = distance(o, e);
        if (d < rx.radius) {
          o.elemVulnTimer = Math.max(o.elemVulnTimer || 0, 3.2);
          if (!o.boss && !o.bossOrb && d > 8) {
            o.x += ((e.x - o.x) / d) * 26;
            o.y += ((e.y - o.y) / d) * 26;
          }
          this.hit(o, rxDmg, false, false);
        }
      }
    }
    const convState = evaluateGrandConvergence(this.reactionsById);
    if (convState.ready && (!this.grandConvergenceActive || (this.reactionCount > 0 && this.reactionCount % 12 === 0))) {
      this.triggerGrandElementalConvergence();
    }
    return rx;
  }

  /** 觉醒或重奏「万象三律交响劫」：释放 280px 破界棱镜超新星清空普通敌弹、3 倍碎幕重创强敌护幕并吸附周围金星。 */
  triggerGrandElementalConvergence() {
    if (this.mode === 'daily' || !this.player) return false;
    const firstAwakening = !this.grandConvergenceActive;
    this.grandConvergenceActive = true;
    this.convergenceCount = (this.convergenceCount || 0) + 1;
    const p = this.player;
    const rad = ELEMENTAL_GRAND_CONVERGENCE.radius || 280;
    const apMul = this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1;
    const novaDmg = (this.stats.damage * 2.35 + this.level * 8.5) * apMul;
    if (!this.convergenceBursts) this.convergenceBursts = [];
    this.convergenceBursts.push({
      id: ELEMENTAL_GRAND_CONVERGENCE.id,
      x: p.x,
      y: p.y,
      r: rad,
      color: ELEMENTAL_GRAND_CONVERGENCE.color,
      accent: ELEMENTAL_GRAND_CONVERGENCE.accent,
      age: 0,
      duration: 0.96,
    });
    if (this.convergenceBursts.length > 4) this.convergenceBursts.shift();
    this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > rad);
    for (const g of this.gems) {
      if (distance(g, p) < 340) g.attracted = true;
    }
    for (const foe of this.enemies) {
      if (foe.dead || distance(foe, p) > rad * 1.14) continue;
      if (foe.boss && (foe.wardHp || 0) > 0) this.damageBossElementalWard(foe, novaDmg * 1.15, '', true);
      if ((foe.championWardHp || 0) > 0) this.damageChampionWard(foe, novaDmg * 1.15, '', true);
      if (distance(foe, p) <= rad) {
        foe.elemVulnTimer = Math.max(foe.elemVulnTimer || 0, 3.4);
        this.hit(foe, novaDmg, true, false);
      }
    }
    this.rings.push({ x: p.x, y: p.y, r: 24, max: rad, life: .82, color: ELEMENTAL_GRAND_CONVERGENCE.color });
    this.rings.push({ x: p.x, y: p.y, r: 12, max: rad * .72, life: .64, color: ELEMENTAL_GRAND_CONVERGENCE.accent });
    this.float(p.x, p.y - 56, `${ELEMENTAL_GRAND_CONVERGENCE.glyph} ${ELEMENTAL_GRAND_CONVERGENCE.name}`, ELEMENTAL_GRAND_CONVERGENCE.color, true);
    this.chord([523.25, 659.25, 783.99, 1046.5, 1318.5], .34, 'triangle', .034);
    if (firstAwakening) {
      this.cb.onEvent?.({ type: 'evolution', title: `三律同鸣 · ${ELEMENTAL_GRAND_CONVERGENCE.name}`, text: '元素反应伤害永久 +18%，拾取范围 +25，每 12 次反应重奏棱镜新星' });
    }
    return true;
  }

  /** 使用图鉴的技能名提示命中，避免战斗与档案维护两套名称。 */
  floatStarportSkill(kind, element) {
    const skill = STARPORT_CREATURES.get(kind)?.attackSkill;
    if (!skill) return false;
    const { icon, ringColor } = getElementDamageProfile(element);
    this.float(this.player.x, this.player.y - 26, `${icon} ${skill}`, ringColor);
    return true;
  }

  /** 结算怪物技能命中玩家时的九系专属元素伤害与状态反馈。 */
  applyEnemyElementalReaction(elemId, dirX, dirY, rawDmg, ownerKind = '') {
    if (this.mode === 'daily') return;
    const p = this.player;
    if (!p || p.hp <= 0) return;
    if (elemId === 'thunder') {
      p.shockTimer = Math.max(p.shockTimer || 0, 1.05);
      this.arcs.push({ ax: p.x - dirX * 18, ay: p.y - dirY * 18, bx: p.x + dirY * 14, by: p.y - dirX * 14, life: .28, offset: (this.fxRng() - .5) * 20 });
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 44, life: .26, color: '#ffd93b' });
    } else if (elemId === 'water') {
      p.drenchedTimer = Math.max(p.drenchedTimer || 0, 1.25);
      p.x += dirX * 12; p.y += dirY * 12;
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 52, life: .30, color: '#2ec4f1' });
      this.puff(p.x, p.y, '#38bdf8', 5, 62);
    } else if (elemId === 'frost') {
      p.chillTimer = Math.max(p.chillTimer || 0, 1.35);
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 48, life: .28, color: '#7ee8ff' });
      this.puff(p.x, p.y, '#bae6fd', 5, 54);
    } else if (elemId === 'flame') {
      p.burnTimer = Math.max(p.burnTimer || 0, 1.6);
      p.burnDps = Math.max(2.2, rawDmg * .22);
      p.burnTick = .48;
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 46, life: .26, color: '#ff5400' });
      this.puff(p.x, p.y, '#ff6b2b', 6, 68);
    } else if (elemId === 'ki_beam') {
      p.x += dirX * 15; p.y += dirY * 15;
      this.rings.push({ x: p.x, y: p.y, r: 10, max: 56, life: .28, color: '#38bdf8' });
    } else if (elemId === 'wind_nature') {
      p.x += dirX * 16; p.y += dirY * 16;
      this.rings.push({ x: p.x, y: p.y, r: 10, max: 54, life: .28, color: '#34d399' });
    } else if (elemId === 'psychic_shadow') {
      p.x -= dirX * 9; p.y -= dirY * 9;
      this.rings.push({ x: p.x, y: p.y, r: 10, max: 46, life: .28, color: '#c77dff' });
    } else if (elemId === 'impact') {
      p.x += dirX * 14; p.y += dirY * 14;
      this.rings.push({ x: p.x, y: p.y, r: 10, max: 50, life: .26, color: '#fb7185' });
    } else if (elemId === 'whimsy_burst') {
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 46, life: .26, color: '#ff66a3' });
      this.puff(p.x, p.y, '#fde047', 5, 58);
    }
    const effect = ENEMY_ELEMENT_HIT_LABELS[elemId];
    if (!this.floatStarportSkill(ownerKind, elemId) && effect) this.float(p.x, p.y - 26, effect[0], effect[1]);
  }

  /** 从角色位置起跳释放多段不重复命中的连锁闪电、记录电弧轨迹并触发雷系跨元素交响反应。 */
  lightning() {
    let origin = this.player;
    const struck = new Set(), rank = this.upgrades.lightning;
    const lDmg = (18 + rank * 10) * (this.evolutions.has('lightning') ? 1.35 : 1);
    for (let n = 0; n < rank + 1; n++) {
      const target = this.enemies.filter(e => !e.dead && !struck.has(e.id) && distance(e, origin) < (n === 0 ? 410 : 200)).sort((a, b) => distance(a, origin) - distance(b, origin))[0];
      if (!target) break;
      struck.add(target.id); this.arcs.push({ ax: origin.x, ay: origin.y, bx: target.x, by: target.y, life: .22, offset: (this.fxRng() - .5) * 32 });
      this.hit(target, lDmg);
      if (!target.dead && this.mode !== 'daily') {
        this.triggerElementalSymphonyReaction(target, 'thunder', lDmg);
        if (!target.dead) target.shockTimer = Math.max(target.shockTimer || 0, 1.35);
      }
      origin = target;
    }
    if (struck.size) this.tone(1000, .07, 'sawtooth', .025, 150);
  }

  /** 对目标敌人结算伤害、元素破甲易伤、星域词条反应、王冠精英圣物掉落与无限首领星章突破（绝不强制结束战局）。 */
  hit(e, damage, crit = false, allowBlast = true) {
    if (e.dead) return;
    if (e.boss && e.orbShieldActive) damage *= .55;
    if (e.boss && (e.wardHp || 0) > 0) damage *= .65;
    if (e.champion && (e.championWardHp || 0) > 0) damage *= .70;
    if (e.boss && (e.vulnerableTimer || 0) > 0) damage *= 1.35;
    if ((e.elemVulnTimer || 0) > 0) damage *= 1.22;
    if (this.mode !== 'daily' && this.championSigils?.has('glacial_sovereign') && ((e.slow || 0) > 0 || (e.chillTimer || 0) > 0 || (e.wardHp || 0) > 0 || (e.championWardHp || 0) > 0)) {
      damage *= 1.12;
    }
    if (e.rockShields > 0) {
      e.rockShields--;
      damage *= .68;
      this.puff(e.x, e.y, '#a68cff', 5, 78);
    }
    if (e.frostPlates > 0) {
      e.frostPlates--;
      damage *= .72;
      this.puff(e.x, e.y, '#9eefff', 4, 70);
    }
    if (!this.impactBursts) this.impactBursts = [];
    const impactProfile = getEnemyElementProfile(e.kind);
    this.impactBursts.push({
      x: e.x,
      y: e.y,
      age: 0,
      duration: crit ? .34 : .20,
      r: Math.max(8, e.r || 12),
      color: crit ? '#ffe27a' : (impactProfile?.color || '#ff9c73'),
      accent: crit ? '#fff6c7' : '#ffb3a4',
      crit,
      defeat: false,
    });
    if (this.impactBursts.length > 28) this.impactBursts.shift();
    if (crit && damage > 35 && !this.reducedMotion) this.shake = Math.max(this.shake, 1.15);
    e.hp -= damage; e.flash = .12;
    if (e.boss && e.hp > 0 && !e.enraged && e.hp <= e.maxHp * .5) {
      this.triggerBossOverdrive(e);
    }
    if (e.hp > 0 && e.biomeTrait === 'void_blink' && !e.voidBlinked && !e.boss && e.hp < e.maxHp * .5) {
      e.voidBlinked = true;
      const d = distance(e, this.player) || 1;
      const px = -(this.player.y - e.y) / d, py = (this.player.x - e.x) / d;
      e.x += px * 56; e.y += py * 56;
      this.puff(e.x, e.y, '#d896ff', 5, 80);
    }
    this.float(e.x, e.y - e.r, String(Math.round(damage)), crit ? '#ffe29a' : '#eadbc6', crit);
    this.puff(e.x, e.y, e.kind === 'ghost' ? COLORS.mint : COLORS.orange, crit ? 4 : 2, 65);
    if (e.hp > 0) return;

    e.dead = true; this.kills++;
    this.impactBursts.push({
      x: e.x,
      y: e.y,
      age: 0,
      duration: e.boss ? 1.05 : .48,
      r: Math.max(10, e.r || 14),
      color: e.boss ? '#ff704e' : (impactProfile?.color || '#ff9c73'),
      accent: e.boss ? '#ffe27a' : '#fff0c2',
      crit: Boolean(crit),
      defeat: true,
    });
    if (this.mode !== 'daily') {
      const cdCut = this.relicResonance?.branches?.chrono_tempest >= 1 ? .42 : .25;
      this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - cdCut);
    }
    this.combo = (this.combo || 0) + 1; this.maxCombo = Math.max(this.maxCombo || 0, this.combo); this.comboTimer = COMBO_DURATION;
    if (this.combo >= 5 && this.combo % 5 === 0) {
      const tempoHz = 360 + Math.min(720, this.combo * 13);
      this.tone(tempoHz, .045, 'triangle', .018, 80);
      if (this.combo === 10 || this.combo === 25 || (this.combo >= 50 && this.combo % 25 === 0)) {
        this.chord([tempoHz, tempoHz * 1.25, tempoHz * 1.5], .10, 'sine', .022);
      }
    }
    const comboBonus = this.mode !== 'daily' && this.combo >= 5 ? Math.min(25, Math.floor(this.combo / 5) * 3) : 0;
    this.score += (e.boss ? 600 * e.stage : e.goblin ? 450 : e.elite ? 48 : 12) + comboBonus;
    if (this.combo === 10 || this.combo === 25 || (this.combo >= 50 && this.combo % 25 === 0)) this.float(this.player.x, this.player.y - 40, `连斩 ×${this.combo}!`, '#ffd86b', true);
    if (this.mode !== 'daily' && this.combo >= 65 && this.combo % 15 === 0 && this.player) {
      this.comboNovas = (this.comboNovas || 0) + 1;
      const fam = this.familiarSpec || getHeroFamiliarSpirit(this.characterId);
      const novaElem = fam?.assistElement || getHeroElementProfile(this.characterId).id;
      const novaCol = fam?.color || '#ffd166';
      const novaDmg = (this.stats.damage * 1.45 + this.level * 5.8) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
      this.rings.push({ x: this.player.x, y: this.player.y, r: 18, max: 180, life: .52, color: novaCol });
      for (const other of this.enemies) {
        if (other.dead || other.id === e.id || distance(other, this.player) > 180) continue;
        if (other.boss && (other.wardHp || 0) > 0) this.damageBossElementalWard(other, novaDmg * 1.8, novaElem, false);
        if ((other.championWardHp || 0) > 0) this.damageChampionWard(other, novaDmg * 1.8, novaElem, false);
        this.hit(other, novaDmg, true, false);
        if (!other.dead) this.triggerElementalSymphonyReaction(other, novaElem, novaDmg);
      }
    }
    this.gems.push({ x: e.x, y: e.y, value: e.xp, rare: Boolean(e.boss || e.goblin || e.elite), attracted: Boolean(e.goblin) });

    if (e.champion && this.mode !== 'daily') {
      this.championsSlain = (this.championsSlain || 0) + 1;
      this.bonusBones = (this.bonusBones || 0) + 8;
      this.grantChampionTrophySigil(e.championAffix);
      this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - 3.0);
      this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, e) > 170);
      for (let gi = 0; gi < 3; gi++) {
        const ga = (gi / 3) * TAU;
        this.gems.push({ x: e.x + Math.cos(ga) * 20, y: e.y + Math.sin(ga) * 20, value: 12 + this.level * 2, rare: true, attracted: true });
      }
      const burstDmg = this.stats.damage * 1.6 + this.level * 6;
      for (const other of this.enemies) {
        if (!other.dead && other.id !== e.id && distance(other, e) < 170) {
          this.hit(other, burstDmg, true, false);
        }
      }
      this.rings.push({ x: e.x, y: e.y, r: 14, max: 170, life: .62, color: e.championColor || '#38bdf8' });
      this.float(e.x, e.y - 26, `${e.championGlyph || '♛'} 冠冕讨伐 +8骨片!`, e.championColor || '#38bdf8', true);
    } else if (e.elite && this.mode !== 'daily') {
      this.bonusBones = (this.bonusBones || 0) + 4;
      const rRoll = this.relicRng ? this.relicRng() : this.fxRng();
      if (rRoll < .28 && (this.relics || []).filter(r => !r.collected).length < 3) {
        this.spawnRelic(undefined, e.x, e.y);
      }
    }

    if (e.goblin) {
      const gobBones = this.characterId === 'corsair' ? 24 : 20;
      this.bonusBones = (this.bonusBones || 0) + gobBones;
      this.skillCooldown = 0;
      for (let gi = 0; gi < 7; gi++) {
        const ga = (gi / 7) * TAU;
        this.gems.push({ x: e.x + Math.cos(ga) * 22, y: e.y + Math.sin(ga) * 22, value: 11 + this.level * 2, rare: true, attracted: true });
      }
      if (this.hearts.length < 35) this.hearts.push({ x: e.x, y: e.y - 6, life: 40 });
      this.rings.push({ x: e.x, y: e.y, r: 12, max: 180, life: .75, color: '#ffd452' });
      this.float(e.x, e.y - 30, `♛ 宝袋爆裂 +${gobBones}骨片!`, '#ffd452', true);
      this.chord([587.33, 739.99, 880, 1174.66], .28, 'triangle', .032);
      this.cb.onEvent?.({ type: 'evolution', text: `♛ 击败黄金盗宝骨灵 · 收获 +${gobBones} 骨片并立即刷新觉醒战技` });
    }
    if (e.bossOrb) {
      const parent = this.enemies.find(b => !b.dead && b.boss && b.id === e.parentBossId);
      if (parent) {
        const shatter = Math.round(parent.maxHp * .08);
        parent.hp = Math.max(1, parent.hp - shatter);
        parent.flash = .2;
        const remain = this.enemies.filter(o => !o.dead && o.bossOrb && o.parentBossId === parent.id).length;
        if (remain === 0) {
          parent.orbShieldActive = false;
          parent.vulnerableTimer = 3.2;
          parent.slow = Math.max(parent.slow || 0, 1.6);
          parent.slowFactor = Math.min(parent.slowFactor || 1, .45);
          this.rings.push({ x: parent.x, y: parent.y, r: 16, max: 185, life: .65, color: '#ffe278' });
          this.float(parent.x, parent.y - parent.r - 14, '✦ 星核全破 · 首领易伤!', '#ffe278', true);
        }
      }
    }
    const vampRate = this.evolutions.has('crimson') ? .30 : .15;
    this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.upgrades.vampirism * vampRate);
    if (this.rng() < .025 + this.upgrades.luck * .012 || e.boss) if (this.hearts.length < 35) this.hearts.push({ x: e.x + 15, y: e.y, life: 40 });
    this.puff(e.x, e.y, e.boss ? COLORS.orange : COLORS.mint, e.boss ? 24 : 6, 95);
    const frostNova = allowBlast && this.evolutions.has('frost') && e.slow > 0;
    if (allowBlast && (frostNova || (this.upgrades.blast && this.rng() < .4 + this.upgrades.blast * .1))) {
      const radius = Math.round((38 + this.upgrades.blast * 13) * (frostNova ? 1.45 : 1));
      this.rings.push({ x: e.x, y: e.y, r: 6, max: radius, life: frostNova ? .48 : .32, frostNova, color: frostNova ? '#7ee4ff' : COLORS.orange });
      if (frostNova) this.puff(e.x, e.y, '#9eeeff', 12, 115);
      const blastDmg = frostNova ? (18 + this.upgrades.blast * 11) : (12 + this.upgrades.blast * 8);
      for (const other of this.enemies) if (!other.dead && distance(other, e) < radius) {
        if (frostNova) { other.slow = Math.max(other.slow || 0, 2.2); other.slowFactor = Math.min(other.slowFactor || 1, .36); }
        this.hit(other, blastDmg, frostNova, false);
      }
    }

    if (e.boss) {
      this.bosses++;
      for (const orb of this.enemies) if (orb.bossOrb && orb.parentBossId === e.id) orb.dead = true;
      this.bossHazards = (this.bossHazards || []).filter(hz => hz.bossId !== e.id);
      const healMul = e.stage === 3 ? .35 : .25;
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.stats.maxHp * healMul);
      this.chord([392, 493.88, 587.33, 783.99], .36, 'triangle', .034);
      this.enemyShots.length = 0;
      this.stageWarpTimer = Math.max(this.stageWarpTimer || 0, 3.6);
      this.rings.push({ x: e.x, y: e.y, r: 20, max: 290, life: 1, color: COLORS.orange });
      if (this.mode !== 'daily') {
        if (e.stage >= 3) this.bonusBones = (this.bonusBones || 0) + 10 + e.stage * 3;
        if (e.stage === 3) this.aegisCharges = Math.min(5, (this.aegisCharges || 0) + 1);
        this.spawnRelic(undefined, e.x, e.y, { ascended: e.stage >= 4 });
      }
      if (e.stage >= 3 && !this.dawnCleared) {
        this.dawnCleared = true;
        this.float(this.player.x, this.player.y - 46, '☀ 破晓达成 · 无尽星章开启!', '#ffe278', true);
      }
      const victory = e.stage === 3 ? '破晓里程碑达成 · 远征继续' : `${e.name} 已击败`;
      this.cb.onEvent?.({
        type: 'bossDefeated', title: victory,
        text: getInfiniteBossNarrative(e.stage, 'defeat'),
      });
      const nextChapter = Math.max((this.chapter || 1) + 1, 1 + this.bosses);
      const biomeNow = getWorldBiome(this.player.x, this.player.y);
      this.advanceInfiniteChapter(nextChapter, biomeNow.id, victory);
      this.emitHud();
    }
  }

  isShieldReady() {
    return this.upgrades.shield > 0 && this.shieldCooldown <= 0;
  }

  /** 结算玩家受击：依次判定无敌帧、星辉圣盾、锅盖护盾、扣血、被动复活章与败北结算。 */
  hurt(damage) {
    const p = this.player;
    if (p.invincible > 0 || this.state !== 'playing') return;
    if (this.aegisCharges > 0) {
      this.aegisCharges--; p.invincible = .65;
      this.rings.push({ x: p.x, y: p.y, r: 22, max: 92, life: .42, color: COLORS.mint });
      this.float(p.x, p.y - 32, '圣盾抵御', COLORS.mint);
      if (this.mode !== 'daily') this.triggerAegisElementalParry();
      if (this.evolutions.has('aegis')) this.triggerSolarAegisPulse();
      this.emitHud();
      return;
    }
    if (this.isShieldReady()) {
      const baseCd = 16 - this.upgrades.shield * 2;
      this.shieldCooldown = this.evolutions.has('aegis') ? baseCd * .7 : baseCd;
      p.invincible = .55;
      this.rings.push({ x: p.x, y: p.y, r: 20, max: 75, life: .35, color: COLORS.lilac });
      this.float(p.x, p.y - 32, '格挡', COLORS.lilac);
      if (this.mode !== 'daily') this.triggerAegisElementalParry();
      if (this.evolutions.has('aegis')) this.triggerSolarAegisPulse();
      return;
    }
    if (this.characterId === 'paladin' && this.mode !== 'daily') damage *= .88;
    if ((this.relicDragonTimer || 0) > 0 && this.mode !== 'daily') damage *= .80;
    if (this.mode !== 'daily' && this.relicResonance?.branches?.aurora_sanctuary >= 1) {
      damage *= this.relicResonance.branches.aurora_sanctuary >= 2 ? .80 : .88;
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

  /** 在星辉圣盾或护盾格挡触发时释放角色固有九系元素碎星反震波：净弹震退、削减护幕并返还战技与冲刺冷却。 */
  triggerAegisElementalParry() {
    if (this.mode === 'daily' || !this.player) return false;
    const p = this.player;
    this.aegisParries = (this.aegisParries || 0) + 1;
    this.skillCooldown = Math.max(0, (this.skillCooldown || 0) - 1.2);
    this.dashCooldown = Math.max(0, (this.dashCooldown || 0) - 0.6);
    const heroElem = getHeroElementProfile(this.characterId);
    const rad = 165;
    const parryDmg = (this.stats.damage * 1.45 + this.level * 5.5) * (this.apotheosisActive ? QUAD_HYPER_APOTHEOSIS.damageMul : 1);
    this.enemyShots = this.enemyShots.filter(b => b.boss || distance(b, p) > 155);
    this.rings.push({ x: p.x, y: p.y, r: 20, max: rad, life: .48, color: heroElem.color || '#7ef9ff' });
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = distance(e, p);
      if (d > rad) continue;
      if (!e.boss && !e.bossOrb && d > 1) {
        e.x += ((e.x - p.x) / d) * 32;
        e.y += ((e.y - p.y) / d) * 32;
      }
      if (e.boss && (e.wardHp || 0) > 0) this.damageBossElementalWard(e, parryDmg * 1.8, heroElem.id, false);
      if ((e.championWardHp || 0) > 0) this.damageChampionWard(e, parryDmg * 1.8, heroElem.id, false);
      this.hit(e, parryDmg, true, false);
      if (!e.dead) {
        this.triggerElementalSymphonyReaction(e, heroElem.id, parryDmg);
        if (!e.dead) {
          if (heroElem.id === 'water') e.drenchedTimer = Math.max(e.drenchedTimer || 0, 1.7);
          else if (heroElem.id === 'frost') { e.chillTimer = Math.max(e.chillTimer || 0, 1.8); e.slow = Math.max(e.slow || 0, 1.5); e.slowFactor = Math.min(e.slowFactor || 1, .58); }
          else if (heroElem.id === 'thunder') e.shockTimer = Math.max(e.shockTimer || 0, 1.5);
          else if (heroElem.id === 'flame') { e.burnTimer = Math.max(e.burnTimer || 0, 2.0); e.burnDps = Math.max(e.burnDps || 0, parryDmg * .26); }
        }
      }
    }
    return true;
  }

  /** 消耗当前等级经验阈值提升角色等级并弹出三选一异能候选项；全部满级时强化星躯生命上限与回血。 */
  levelUp() {
    this.xp -= this.xpNext; this.level++; this.xpNext = 9 + this.level * 6;
    this.syncFamiliarSpirit(true);
    this.pendingChoices = makeUpgradeChoices(this.upgrades, this.upgradeRng);
    this.chord([523.25, 783.99, 1046.5], .24, 'sine', .030);
    this.rings.push({ x: this.player.x, y: this.player.y, r: 5, max: 150, life: .6, color: COLORS.mint });
    if (this.pendingChoices.length) {
      this.state = 'upgrade';
      this.emitHud();
      this.cb.onUpgrade?.([...this.pendingChoices]);
      // 同步自动加点已经恢复战斗，保留玩家按住的方向。等待手动选择时清空输入。
      if (this.state === 'upgrade') this.setInput();
    } else {
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 30);
      this.cb.onEvent?.({ type: 'level', text: `星躯突破 Lv.${this.level} · 回复 30 生命` });
    }
  }

  /** 仅在角色阵亡或玩家主动结算时结束战局；若已突破破晓里程碑则自动授予破晓凯旋荣誉与加成。 */
  finish(won) {
    if (this.state === 'ended') return;
    const finalWon = Boolean(won || this.dawnCleared);
    this.state = 'ended'; this.setInput(); this.emitHud();
    this.cb.onEnd?.({
      mode: this.mode,
      characterId: this.characterId,
      time: this.time,
      kills: this.kills,
      maxCombo: this.maxCombo || 0,
      level: this.level,
      chapter: this.chapter || 1,
      dawnCleared: Boolean(this.dawnCleared),
      relicsCollected: this.relicsCollected || 0,
      relicResonanceTier: this.relicResonance?.totalTier || 0,
      covenantsCompleted: this.covenantsCompleted || 0,
      nexusesActivated: this.nexusesActivated || 0,
      reactionCount: this.reactionCount || 0,
      unisonCasts: this.unisonCasts || 0,
      championsSlain: this.championsSlain || 0,
      perfectDodges: this.perfectDodges || 0,
      turretsDeployed: this.turretsDeployed || 0,
      aegisParries: this.aegisParries || 0,
      dronesDeployed: this.dronesDeployed || 0,
      biomesVisited: this.visitedBiomes ? this.visitedBiomes.size : 1,
      expeditionTier: this.expeditionTier || 0,
      shrinesActivated: this.shrinesActivated || 0,
      shrineKindsCount: this.visitedShrineKinds ? this.visitedShrineKinds.size : 0,
      shrineTrinityAwakened: Boolean(this.shrineTrinityAwakened),
      championSigils: [...(this.championSigils || [])],
      championSigilCount: this.championSigils ? this.championSigils.size : 0,
      championRegaliaAwakened: Boolean(this.championRegaliaAwakened),
      convergenceCount: this.convergenceCount || 0,
      grandConvergenceActive: Boolean(this.grandConvergenceActive),
      evolutions: [...this.evolutions],
      hyperDuets: [...(this.hyperDuets || [])],
      apotheosisActive: Boolean(this.apotheosisActive),
      familiarAscended: Boolean(this.familiarAscended),
      score: Math.round(this.score + this.time * 3 + (finalWon ? 2000 : 0)),
      bosses: this.bosses,
      bonusBones: this.bonusBones || 0,
      won: finalWon,
      seed: this.seed,
    });
  }

  /** 汇总当前角色生命、无限星章、星域险度、圣物增益、技能冷却与世界事件状态并派发至 HUD 回调。 */
  emitHud() {
    if (!this.player) return;
    const e = this.enemies.find(e => e.boss && !e.dead);
    const gob = this.enemies.find(g => g.goblin && !g.dead);
    const biome = getWorldBiome(this.player.x, this.player.y);
    const biomeMonster = getBiomeMonsterProfile(biome.id);
    const biomeWonder = getBiomeScenicWonder(biome.id);
    const activeShrines = (this.shrines || []).filter(s => !s.used).map(s => ({ id: s.id, kind: s.kind, name: s.name, color: s.color }));
    const activePods = (this.pods || []).filter(pod => !pod.opened && pod.life > 0).map(pod => ({ id: pod.id, hp: pod.hp, maxHp: pod.maxHp }));
    const activeObelisks = (this.obelisks || []).filter(o => !o.done).map(o => ({ id: o.id, progress: obProgress(o), active: o.active, color: o.color }));
    const activeRelics = (this.relics || []).filter(r => !r.collected).map(r => ({ id: r.id, kind: r.kind, name: r.name, color: r.color }));
    const activeCovenantGates = (this.covenantGates || []).filter(g => !g.used).map(g => ({ id: g.id, kind: g.kind, name: g.name, shortTag: g.shortTag, color: g.color }));
    const celestial = this.mode !== 'daily' && this.celestialEvent && (this.celestialTimer || 0) > 0
      ? { ...this.celestialEvent, remaining: this.celestialTimer }
      : null;
    this.cb.onHud?.({
      hp: Math.max(0, this.player.hp),
      maxHp: this.stats.maxHp,
      xp: this.xp,
      xpNext: this.xpNext,
      level: this.level,
      chapter: this.chapter || 1,
      dawnCleared: Boolean(this.dawnCleared),
      kills: this.kills,
      combo: this.combo || 0,
      comboTimer: this.comboTimer,
      comboMax: COMBO_DURATION,
      maxCombo: this.maxCombo || 0,
      aegisCharges: this.aegisCharges,
      shieldReady: this.isShieldReady(),
      shockTimer: this.player.shockTimer,
      drenchedTimer: this.player.drenchedTimer,
      chillTimer: this.player.chillTimer,
      burnTimer: this.player.burnTimer,
      frenzyTimer: this.frenzyTimer || 0,
      relicBladeTimer: this.relicBladeTimer || 0,
      relicPlumeTimer: this.relicPlumeTimer || 0,
      relicDrumTimer: this.relicDrumTimer || 0,
      relicDragonTimer: this.relicDragonTimer || 0,
      relicResonance: this.relicResonance || null,
      relicVault: { ...(this.relicVault || {}) },
      activeCovenant: this.activeCovenant ? { ...this.activeCovenant } : null,
      activeCovenantGates,
      covenantsCompleted: this.covenantsCompleted || 0,
      covenantStacks: { ...(this.covenantStacks || {}) },
      celestial,
      activeShrines,
      activePods,
      activeObelisks,
      activeRelics,
      activeGoblin: Boolean(gob),
      bonusBones: this.bonusBones || 0,
      biome: {
        id: biome.id,
        name: biome.name,
        color: biome.color,
        shortBuff: biome.shortBuff,
        tier: biomeMonster.tier,
        tierLabel: biomeMonster.tierLabel,
        lineage: biomeMonster.lineage,
        traitName: biomeMonster.traitName,
        wonderName: biomeWonder.name,
      },
      story: this.currentStory || null,
      time: this.time,
      wave: this.wave,
      nextBossStage: this.bossesSpawned + 1,
      nextBossAt: getBossArrivalTime(this.bossesSpawned + 1),
      nextBossBlocked: Boolean(e),
      dashCooldown: this.dashCooldown,
      dashMax: this.stats.dashMax,
      skillCooldown: this.skillCooldown || 0,
      skillMax: this.stats.skillMax || 11.5,
      skillAwakened: this.isHeroSkillAwakened(),
      skillName: this.isHeroSkillAwakened() ? getHeroSkillAwakening(this.characterId).awakenedName : (this.stats.skillName || '旋风骨锤'),
      score: Math.round(this.score + this.time * 3),
      evolutions: [...this.evolutions],
      hyperDuets: [...(this.hyperDuets || [])],
      apotheosisActive: Boolean(this.apotheosisActive),
      familiar: this.mode !== 'daily' && this.familiarActive && this.familiarSpec ? {
        id: this.familiarSpec.id,
        name: this.familiarSpec.name,
        shortTag: this.familiarSpec.shortTag,
        motif: this.familiarSpec.motif,
        glyph: this.familiarSpec.glyph,
        color: this.familiarSpec.color,
        accent: this.familiarSpec.accent,
        assistElement: this.familiarSpec.assistElement,
        unisonShortTag: this.familiarSpec.unisonShortTag,
        ascended: Boolean(this.familiarAscended),
      } : null,
      unisonCasts: this.unisonCasts || 0,
      championsSlain: this.championsSlain || 0,
      perfectDodges: this.perfectDodges || 0,
      astralReflexTimer: this.astralReflexTimer || 0,
      grandConvergenceActive: Boolean(this.grandConvergenceActive),
      convergenceCount: this.convergenceCount || 0,
      turretsDeployed: this.turretsDeployed || 0,
      aegisParries: this.aegisParries || 0,
      dronesDeployed: this.dronesDeployed || 0,
      activeDrones: (this.podDrones || []).filter(d => d.life > 0.05).length,
      biomesVisited: this.visitedBiomes ? this.visitedBiomes.size : 1,
      expeditionMilestone: this.mode !== 'daily' ? evaluateExpeditionMilestone(this.visitedBiomes) : null,
      comboTempo: this.mode !== 'daily' ? evaluateComboTempoTier(this.combo) : null,
      shrinesActivated: this.shrinesActivated || 0,
      shrineKindsCount: this.visitedShrineKinds ? this.visitedShrineKinds.size : 0,
      shrineTrinityAwakened: Boolean(this.shrineTrinityAwakened),
      championSigils: [...(this.championSigils || [])],
      championSigilCount: this.championSigils ? this.championSigils.size : 0,
      championRegaliaAwakened: Boolean(this.championRegaliaAwakened),
      activeTurrets: (this.turrets || []).filter(t => !t.expired && t.life > 0.05).map(t => ({ id: t.id, name: t.name, shortTag: t.shortTag, glyph: t.glyph, color: t.color, remaining: t.life })),
      activeChampion: (() => {
        const chFoe = this.enemies.find(x => !x.dead && x.champion);
        return chFoe ? { name: chFoe.name, shortTag: chFoe.championShortTag, glyph: chFoe.championGlyph, color: chFoe.championColor, wardHp: Math.round(chFoe.championWardHp || 0) } : null;
      })(),
      nexusInfusion: this.nexusInfusion && this.nexusInfusion.remaining > 0.05 ? { ...this.nexusInfusion } : null,
      activeNexuses: (this.nexuses || []).filter(nx => !nx.used).map(nx => ({ id: nx.id, kind: nx.kind, name: nx.name, shortTag: nx.shortTag, glyph: nx.glyph, color: nx.color })),
      reactionCount: this.reactionCount || 0,
      lastReaction: this.lastReaction && this.lastReaction.timer > 0.05 ? { ...this.lastReaction } : null,
      boss: e ? {
        name: e.name,
        stage: e.stage,
        hp: Math.max(0, e.hp),
        maxHp: e.maxHp,
        mechanicId: e.mechanicId || '',
        mechanicName: e.mechanicName || '',
        counterTip: e.counterTip || '',
        enraged: Boolean(e.enraged),
        orbShieldActive: Boolean(e.orbShieldActive),
        vulnerableTimer: e.vulnerableTimer || 0,
        orbCount: this.enemies.filter(o => !o.dead && o.bossOrb && o.parentBossId === e.id).length,
        wardHp: Math.max(0, e.wardHp || 0),
        wardMaxHp: e.wardMaxHp || 0,
        wardName: e.wardName || '',
        wardShortTag: e.wardShortTag || '',
        wardGlyph: e.wardGlyph || '',
        wardColor: e.wardColor || '',
        wardWeakLabel: e.wardWeakLabel || '',
      } : null,
      upgrades: { ...this.upgrades },
    });
  }

  /** 仅英雄主动战技和合击可避开检查面板。敌人招式和伤害数字保留原来的命中位置。 */
  castLabel(text, color, caption = text, lift = 36) {
    this.float(this.player.x, this.player.y - lift, text, color, true, caption);
  }

  /** 在世界坐标处推入一条带上限裁剪的浮动战斗数字或状态提示文本。 */
  float(x, y, text, color, big = false, castCaption = null) {
    if (this.labels.length >= 65) this.labels.shift();
    // 同帧出现的战技、星灵合击和升级共用锚点，分配稳定行号，避免投影后文字重叠。
    let row = 0;
    if (big) {
      let occupied = 0;
      for (const other of this.labels) {
        if (other.big && other.life > .1 && Math.abs(other.x - x) < 110 && Math.abs(other.y - y) < 34) {
          occupied |= 1 << (other.row || 0);
        }
      }
      while (row < 4 && (occupied & (1 << row))) row++;
      if (row === 4) {
        // 同一位置只保留四行，新的重要提示替代最早的一条。
        const index = this.labels.findIndex(q => q.big && q.life > .1 && Math.abs(q.x - x) < 110 && Math.abs(q.y - y) < 34);
        row = this.labels[index].row || 0;
        this.labels.splice(index, 1);
      }
    }
    this.labels.push({ x, y, text, color, big, castCaption, row, life: .65 });
  }
  /** 在世界坐标处生成受粒子总数上限与减少动态效果约束的爆散粒子簇。 */
  puff(x, y, color, count, speed) {
    if (this.reducedMotion) count = Math.min(2, count);
    count = Math.min(count, 260 - this.particles.length);
    for (let n = 0; n < count; n++) { const a = this.fxRng() * TAU, v = speed * (.2 + this.fxRng()); this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, life: .25 + this.fxRng() * .3, size: 1.5 + this.fxRng() * 2 }); }
  }
  /** 使用 Web Audio API 合成带频率滑音与音量包络的单音效果；音频不可用时静默降级。 */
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
  /** 依次错峰触发多音符琶音和弦，用于升级、圣坛共鸣、圣物觉醒与首领击破反馈。 */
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

  /** 绘制 2D 回退模式下的完整星章极光天穹、星界圣物、八英雄精雕飞弹、九相差异化怪物与跃迁星门动画。 */
  render() {
    if (!this.player || !this.ctx) return;
    const c = this.ctx, w = this.width, h = this.height;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.drawDeepSky(c);
    c.save();
    const shakeX = this.shake ? Math.sin(this.time * 79) * this.shake : 0, shakeY = this.shake ? Math.cos(this.time * 61) * this.shake : 0;
    c.translate(w / 2 + shakeX, h / 2 + shakeY); c.scale(this.zoom, this.zoom); c.translate(-this.camera.x, -this.camera.y);

    // 八大星域 2D 悬浮场景奇观地标
    if (this.mode !== 'daily') {
      const halfW = w / this.zoom / 2, halfH = h / this.zoom / 2;
      for (const wonder of Object.values(BIOME_SCENIC_WONDERS)) {
        if (Math.abs(wonder.x - this.camera.x) > halfW + 140 || Math.abs(wonder.y - this.camera.y) > halfH + 140) continue;
        const wBob = this.reducedMotion ? 0 : Math.sin(this.time * 1.8 + wonder.x) * 3.5;
        c.save();
        c.translate(wonder.x, wonder.y + wBob);
        ellipse(c, 0, 12, 42, 16, wonder.color + '1c');
        c.strokeStyle = wonder.color + '77'; c.lineWidth = 1.8;
        c.beginPath(); c.ellipse(0, 6, 36, 13, 0, 0, TAU); c.stroke();
        star2D(c, 0, -14, 6, 13, 5.5, wonder.color, wonder.accent, 1.2);
        if (typeof c.fillText === 'function') {
          c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff8e6bb';
          c.fillText(wonder.name, 0, 30);
        }
        c.restore();
      }
    }

    // 星章突破跃迁星门环动画
    if ((this.stageWarpTimer || 0) > 0.02) {
      const wt = clamp(this.stageWarpTimer / 3.6, 0, 1);
      c.save();
      c.translate(this.player.x, this.player.y);
      c.globalAlpha = Math.min(.72, wt * .9);
      c.strokeStyle = this.dawnCleared ? '#ffe278' : '#7ee8ff';
      c.lineWidth = 2.6;
      const rad = 55 + (1 - wt) * 190;
      c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.stroke();
      for (let wi = 0; wi < 6; wi++) {
        const wa = (wi / 6) * TAU + (this.reducedMotion ? 0 : this.time * 2.4);
        star2D(c, Math.cos(wa) * rad, Math.sin(wa) * rad, 4, 6.2, 2.4, '#fff6d8');
      }
      c.restore();
    }
    // 无限星章天象 2D 动画（流星火雨坠落与天象星冕光环）
    if (this.mode !== 'daily' && this.celestialEvent && (this.celestialTimer || 0) > 0) {
      c.save();
      c.translate(this.player.x, this.player.y);
      c.globalAlpha = .24;
      c.strokeStyle = this.celestialEvent.color || '#7ee8ff';
      c.lineWidth = 2.0;
      c.beginPath(); c.arc(0, 0, 132 + (this.reducedMotion ? 0 : Math.sin(this.time * 2.4) * 8), 0, TAU); c.stroke();
      c.restore();
    }
    for (const m of (this.meteors || [])) {
      const pProg = clamp(m.progress || 0, 0, 1);
      c.save();
      c.strokeStyle = '#ffd46899'; c.lineWidth = 2;
      c.beginPath(); c.arc(m.x, m.y, m.r * (.35 + pProg * .65), 0, TAU); c.stroke();
      const mx = m.x + (1 - pProg) * 58, my = m.y - (1 - pProg) * 175;
      line(c, mx + 24, my - 64, mx, my, '#ff9f43aa', 5);
      star2D(c, mx, my, 5, 11, 5, '#ffd468', '#fff8e0', 1.2);
      c.restore();
    }
    // 超武「星河引力涡」2D 黑洞吸积盘渲染
    for (const gw of (this.gravityWells || [])) {
      c.save(); c.translate(gw.x, gw.y);
      ellipse(c, 0, 0, gw.r * .42, gw.r * .42, '#241448aa');
      c.strokeStyle = '#b892ffcc'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, gw.r * .72, 0, TAU); c.stroke();
      star2D(c, 0, 0, 6, 12, 5, '#d896ff', '#fff6e8', 1.1);
      c.restore();
    }
    // 高阶首领专属战场领域实体 2D 渲染
    for (const hz of (this.bossHazards || [])) {
      const warming = hz.warmup > 0;
      c.save();
      if (hz.kind === 'dragon_pillar') {
        c.translate(hz.x, hz.y);
        ellipse(c, 0, 0, hz.r, hz.r, warming ? '#ff9f4324' : '#ff6b2b55');
        c.strokeStyle = warming ? '#ffd468bb' : '#ff9f43'; c.lineWidth = warming ? 2 : 3.2;
        c.beginPath(); c.arc(0, 0, hz.r, 0, TAU); c.stroke();
        if (!warming) star2D(c, 0, 0, 6, 18, 7, '#ffd468', '#ff5238', 1.4);
      } else if (hz.kind === 'arbiter_cross') {
        c.translate(hz.x, hz.y);
        for (let bi = 0; bi < 2; bi++) {
          const ba = hz.angle + bi * (Math.PI * .5);
          const lx = Math.cos(ba) * (hz.length || 340), ly = Math.sin(ba) * (hz.length || 340);
          line(c, -lx, -ly, lx, ly, warming ? '#7ee8ff66' : '#52b8ffdd', warming ? 2.2 : 9.5);
          if (!warming) line(c, -lx, -ly, lx, ly, '#ffffff', 3.0);
        }
      } else if (hz.kind === 'void_rift') {
        c.translate(hz.x, hz.y);
        ellipse(c, 0, 0, hz.r * .55, hz.r * .55, warming ? '#e854b822' : '#4a146888');
        c.strokeStyle = '#e854b8cc'; c.lineWidth = warming ? 1.8 : 2.8;
        c.beginPath(); c.arc(0, 0, hz.r * .85, 0, TAU); c.stroke();
      }
      c.restore();
    }

    for (const g of this.gems) {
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
    for (const rel of (this.relics || [])) {
      if (rel.collected) continue;
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.6 + rel.id) * 3.2;
      c.save(); c.translate(rel.x, rel.y + bob);
      ellipse(c, 0, 8, 22, 10, (rel.color || '#ffd468') + '30');
      c.strokeStyle = (rel.color || '#ffd468') + 'cc'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke();
      star2D(c, 0, -2, 6, 11.5, 5.2, rel.color || '#ffd468', '#fff8e6', 1.3);
      c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff8e6';
      c.fillText(rel.name || '星界圣物', 0, 26);
      c.restore();
    }
    for (const cg of (this.covenantGates || [])) {
      if (cg.used) continue;
      const col = cg.color || '#ff5e78';
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.2 + cg.id) * 2.6;
      c.save(); c.translate(cg.x, cg.y);
      ellipse(c, 0, 8, 28, 12, col + '2e');
      rounded(c, -18, -24, 6, 30, 2, '#222e62');
      rounded(c, 12, -24, 6, 30, 2, '#222e62');
      c.strokeStyle = col; c.lineWidth = 2.6;
      c.beginPath(); c.arc(0, -12, 15, Math.PI, TAU); c.stroke();
      ellipse(c, 0, -10, 10, 13, col + '44');
      star2D(c, 0, -28 + bob, 5, 8.5, 3.6, cg.accent || '#ffd468', '#ffffff', 1.1);
      if (typeof c.fillText === 'function') {
        c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff8e6';
        c.fillText(cg.name || '星门契约', 0, 24);
      }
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
    for (const ob of (this.obelisks || [])) {
      if (ob.done) continue;
      c.save(); c.translate(ob.x, ob.y);
      c.strokeStyle = (ob.color || '#7ee8ff') + '88'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, ob.r, -Math.PI * .5, -Math.PI * .5 + TAU * Math.max(.08, ob.progress)); c.stroke();
      rounded(c, -8, -22, 16, 28, 3, '#1e3068');
      star2D(c, 0, -28, 4, 9, 4, ob.color || '#7ee8ff', '#fff8dc', 1.2);
      c.restore();
    }

    for (const sb of (this.skillBursts || [])) {
      const prog = clamp(sb.age / Math.max(.1, sb.duration), 0, 1);
      const rad = 28 + prog * 145;
      c.save(); c.translate(sb.x, sb.y); c.globalAlpha = (1 - prog) * .82;
      c.strokeStyle = sb.color || '#ffe278'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.stroke();
      drawCastOrbit2D(c, sb.kind, rad, prog, this.reducedMotion);
      if (sb.awakened) {
        const outerR = rad * 1.18;
        c.strokeStyle = '#ffe888'; c.lineWidth = 2.0;
        c.beginPath(); c.arc(0, 0, outerR, 0, TAU); c.stroke();
        for (let m = 0; m < 8; m++) {
          const ma = (m / 8) * TAU - prog * 2.8;
          star2D(c, Math.cos(ma) * outerR, Math.sin(ma) * outerR, 5, 6.2, 2.5, '#ffe888', '#ffffff', 1.0);
        }
      }
      c.restore();
    }

    const drawables = [...this.enemies.filter(e => !e.dead), { ...this.player, hero: true }].sort((a, b) => a.y - b.y);
    for (const e of drawables) {
      if (e.hero) this.drawPlayer(c); else if (Math.abs(e.x - this.camera.x) < w / this.zoom / 2 + 100 && Math.abs(e.y - this.camera.y) < h / this.zoom / 2 + 100) this.drawEnemy(c, e);
    }
    const relicBladeActive = (this.relicBladeTimer || 0) > 0;
    for (const b of this.shots) {
      draw2DHeroShot(c, b, b.heroId || this.characterId, this.time, relicBladeActive);
    }
    for (const ps of (this.petShots || [])) {
      c.save(); c.translate(ps.x, ps.y); c.rotate(this.time * 8);
      ellipse(c, 0, 0, 9.5, 9.5, ps.dragon ? '#ffd45244' : '#ffe27a38');
      star2D(c, 0, 0, ps.dragon ? 6 : 5, ps.dragon ? 8.4 : 7.2, 3.2, ps.dragon ? '#ffd452' : '#ffe268', '#ff9a42', 1.1);
      c.restore();
    }
    for (const b of this.enemyShots) {
      const br = Math.max(6.4, b.r * 1.18);
      const creatureTone = STARPORT_CREATURES.get(b.ownerKind)?.color;
      const shotTone = creatureTone || (b.vortex ? '#38e8ff' : b.feather ? '#ff68a8' : b.prism ? '#5ce8c2' : '#ff334b');
      ellipse(c, b.x, b.y, br + 5, br + 5, shotTone + '38');
      c.strokeStyle = shotTone + 'cc'; c.lineWidth = 1.6; c.beginPath(); c.arc(b.x, b.y, br + 2.5, 0, TAU); c.stroke();
      if (b.boss) {
        ellipse(c, b.x, b.y, br * 1.15, br * 1.1, '#fff6e8');
        c.fillStyle = '#ff3b4e'; c.beginPath(); c.moveTo(b.x - br * .7, b.y - br * .5); c.lineTo(b.x - br * 1.2, b.y - br * 1.25); c.lineTo(b.x - br * .2, b.y - br * .9); c.moveTo(b.x + br * .7, b.y - br * .5); c.lineTo(b.x + br * 1.2, b.y - br * 1.25); c.lineTo(b.x + br * .2, b.y - br * .9); c.fill();
        ellipse(c, b.x - 2.4, b.y - 0.5, 2.0, 2.2, '#ff1f3d');
        ellipse(c, b.x + 2.4, b.y - 0.5, 2.0, 2.2, '#ff1f3d');
        star2D(c, b.x, b.y - br - 3.2, 5, 4.2, 1.9, '#ffe855');
      } else if (b.spark) {
        // 电荷弹靠齿形尾迹提示移动方向。
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        c.strokeStyle = '#fef08a'; c.lineWidth = 2.1;
        c.beginPath(); c.moveTo(-br * 2.2, -3); c.lineTo(-br * 1.2, 4); c.lineTo(-br * .4, -4); c.lineTo(br * .9, 0); c.stroke();
        c.restore();
        star2D(c, b.x, b.y, 6, br * 1.28, br * .52, creatureTone || '#ffd93b', '#ffffff', 1.2);
      } else if (b.snowball) {
        ellipse(c, b.x, b.y, br * 1.12, br * 1.12, '#f0fbff');
        star2D(c, b.x, b.y, 6, br * .95, br * .38, '#38bdf8', '#ffffff', .9);
      } else if (b.parcel) {
        ellipse(c, b.x, b.y, br * 1.08, br * .92, '#574277');
        ellipse(c, b.x - br * .45, b.y + br * .2, br * .56, br * .44, shotTone);
        ellipse(c, b.x + br * .3, b.y - br * .31, br * .54, br * .53, shotTone);
        ellipse(c, b.x + br * .48, b.y + br * .42, br * .24, br * .24, '#ffd4e1');
      } else if (b.bubble) {
        // 尾迹和高光让两颗相邻的水泡可以分别辨认。
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        ellipse(c, -br * 1.1, 0, br * 1.65, br * .72, '#38bdf877');
        c.restore();
        ellipse(c, b.x, b.y, br * 1.16, br * 1.16, '#0ea5e9cc');
        ellipse(c, b.x - br * .32, b.y - br * .32, br * .38, br * .38, '#ffffff');
      } else if (b.rasengan) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        creaturePolygon(c, shotTone, [br * 1.35, 0, -br, -br, -br * .2, 0, -br, br]);
        line(c, -br * .1, 0, br, 0, '#d9fff7', 1.6);
        c.restore();
      } else if (b.fireball) {
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        ellipse(c, -br * 1.15, 0, br * 1.6, br * .82, '#ff540077');
        c.restore();
        ellipse(c, b.x, b.y, br * 1.18, br * 1.18, '#ff5400');
        star2D(c, b.x, b.y, 5, br * .96, br * .46, '#ffe066');
      } else if (b.shadowOrb) {
        ellipse(c, b.x, b.y, br * 1.18, br * 1.18, '#3c096c');
        star2D(c, b.x, b.y, 4, br * 1.05, br * .45, '#c77dff');
      } else if (b.gumPunch) {
        // 压簧的直线冲击用铜色弹簧和楔形前缘表示。
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        c.strokeStyle = '#ffdab2'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(-br * 2.3, 0); c.lineTo(-br * 1.9, -3);
        c.lineTo(-br * 1.55, 3); c.lineTo(-br * 1.15, -3); c.lineTo(-br * .8, 0); c.stroke();
        creaturePolygon(c, shotTone, [-br, -br * .73, br * .45, -br * .73, br * 1.15, 0, br * .45, br * .73, -br, br * .73]);
        line(c, br * .2, -br * .38, br * .83, 0, '#fff1d9', 1.8);
        c.restore();
      } else if (b.lollipop) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        creaturePolygon(c, shotTone, [-br * .95, 0, -br * .1, -br, br, -br * .32, br * .58, br * .68, -br * .25, br]);
        creaturePolygon(c, '#ffe3ed', [-br * .1, -br, br, -br * .32, br * .15, br * .08]);
        c.restore();
      } else if (b.acorn) {
        ellipse(c, b.x, b.y, br * .95, br * .86, '#29665e');
        const spin = this.reducedMotion ? 0 : this.time * 4;
        creatureArc(c, b.x, b.y, br * .8, br * .76, spin, spin + 4.6, shotTone, 2.1);
        creatureArc(c, b.x, b.y, br * .52, br * .42, spin + 1, spin + 4.6, '#c5ffe4');
      } else if (b.konpeito) {
        star2D(c, b.x, b.y, 5, br * 1.12, br * .63, shotTone, '#ffe4c1', 1.0);
      } else if (b.sakuraPuff) {
        ellipse(c, b.x, b.y, br, br, '#6db5d591');
        creatureArc(c, b.x, b.y, br, br, 0, TAU, shotTone, 2.3);
        creatureArc(c, b.x, b.y, br * .7, br * .7, 3.7, 4.85, '#fff3e3');
      } else if (b.goldNugget) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        creaturePolygon(c, shotTone, [-br, 0, -br * .4, -br * .7, br * 1.2, 0, -br * .4, br * .7]);
        line(c, -br * .4, -br * .7, br * .42, -.5, '#e3dafa', 1.5);
        c.restore();
      } else if (b.calciferEmber) {
        ellipse(c, b.x, b.y, br * 1.18, br * 1.18, '#ff8800');
        ellipse(c, b.x, b.y + 1, br * .62, br * .62, '#38bdf8');
      } else if (b.kameWave) {
        // 光弹尾迹沿飞行轴展开，前缘保留可辨认的金色光环。
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        creaturePolygon(c, '#e8b56bb0', [-br * 2.8, 0, 0, -br * .65, br, 0, 0, br * .65]);
        creatureArc(c, 0, 0, br * .65, br * .9, -1.65, 1.65, shotTone, 2.4);
        ellipse(c, br * .1, 0, br * .6, br * .3, '#fff4c0');
        c.restore();
      } else if (b.spaciumRay) {
        // 折光束为同向双线，实际命中半径仍由单枚弹体决定。
        const ba = Math.atan2(b.vy, b.vx);
        c.save(); c.translate(b.x, b.y); c.rotate(ba);
        line(c, -br * 2.8, -br * .29, br * .6, -br * .29, shotTone, br * .26);
        line(c, -br * 2.4, br * .29, br * .84, br * .29, '#a99cf2', br * .26);
        creaturePolygon(c, '#effaff', [0, -br * .55, br * 1.22, 0, 0, br * .55, -br * .3, 0]);
        c.restore();
      } else if (b.clawBeam) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        c.fillStyle = '#60a5fa';
        c.beginPath(); c.moveTo(br * 1.6, 0); c.quadraticCurveTo(0, -br * .95, -br * 1.25, 0); c.quadraticCurveTo(0, br * .95, br * 1.6, 0); c.fill();
        c.restore();
      } else if (b.dragonBall) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        creaturePolygon(c, shotTone, [-br * 1.7, 0, -br * .2, -br * .55, br * 1.2, 0, -br * .2, br * .55]);
        line(c, -br * .9, 0, br * .8, 0, '#ebfff6', 1.8);
        c.restore();
      } else if (b.feather) {
        c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
        c.fillStyle = b.windFan ? '#2ec486' : '#ff68a8';
        c.beginPath(); c.moveTo(br * 1.6, 0); c.quadraticCurveTo(0, -br * .95, -br * 1.3, 0); c.quadraticCurveTo(0, br * .95, br * 1.6, 0); c.fill();
        line(c, -br, 0, br * 1.3, 0, '#ffe898', 1.8);
        c.restore();
      } else if (b.vortex) {
        ellipse(c, b.x, b.y, br * 1.15, br * 1.15, b.redThread ? '#453567cc' : '#133a62cc');
        star2D(c, b.x, b.y, 4, br * 1.1, br * .45, shotTone, '#fff0f6', 1.0);
      } else if (b.prism) {
        star2D(c, b.x, b.y, b.psychic ? 4 : 3, br * 1.35, br * .6, b.psychic ? '#c77dff' : '#5ce8c2', '#fff8e6', 1.1);
      } else {
        ellipse(c, b.x, b.y, br * 1.12, br * 1.12, '#231c30');
        line(c, b.x - br, b.y, b.x + br, b.y, '#ff4757', 2.2);
        line(c, b.x, b.y - br, b.x + 3.2, b.y - br - 4.5, '#f0c46c', 2.0);
        star2D(c, b.x + 3.8, b.y - br - 5.2, 5, 4.0, 1.8, '#ffe855');
      }
    }
    if (this.upgrades.orbit) for (let n = 0; n < this.upgrades.orbit; n++) {
      const evolved = this.evolutions.has('orbit');
      const orbit = getPlayerOrbitState(this.time, this.upgrades.orbit, evolved, this.hyperDuets?.has('celestial_bastion'));
      const a = orbit.angle + n / orbit.count * TAU, rad = orbit.radius, x = this.player.x + Math.cos(a) * rad, y = this.player.y + Math.sin(a) * rad;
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
    c.globalAlpha = 1; c.restore();
    drawCombatLabels(c, this, (x, y) => [
      w / 2 + shakeX + (x - this.camera.x) * this.zoom,
      h / 2 + shakeY + (y - this.camera.y) * this.zoom,
    ]);
    const cosmicEdge = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .34, w / 2, h / 2, Math.max(w, h) * .78);
    cosmicEdge.addColorStop(0, '#00000000'); cosmicEdge.addColorStop(1, '#02041066'); c.fillStyle = cosmicEdge; c.fillRect(0, 0, w, h);
    if (this.player.hp / this.stats.maxHp < .25) { c.strokeStyle = '#ff4d6d66'; c.lineWidth = 12; c.strokeRect(0, 0, w, h); }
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
    for (const rel of (this.relics || [])) {
      if (rel.collected) continue;
      const sx = (rel.x - this.camera.x) * this.zoom + w / 2, sy = (rel.y - this.camera.y) * this.zoom + h / 2;
      if (sx < 34 || sx > w - 34 || sy < 50 || sy > h - 42) {
        const x = clamp(sx, 30, w - 30), y = clamp(sy, 66, h - 42), a = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = rel.color || '#ffd468';
        c.beginPath(); c.moveTo(10, 0); c.lineTo(-5, -5.5); c.lineTo(-5, 5.5); c.closePath(); c.fill(); c.restore();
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

  /** 星云用离屏层合成，星点在世界相机移动时产生独立的远近视差。 */
  drawDeepSky(c) {
    const w = this.width, h = this.height;
    const biome = getWorldBiome(this.camera.x, this.camera.y);
    const cached = this.skyBase;
    if (!cached || cached.w !== w || cached.h !== h || cached.dpr !== this.dpr || cached.biome !== biome.id) {
      const gradient = c.createRadialGradient(w * .51, h * .34, 0, w * .51, h * .48, Math.max(w, h) * .66);
      gradient.addColorStop(0, biome.zenith);
      gradient.addColorStop(.58, biome.mid);
      gradient.addColorStop(1, biome.abyss);
      this.skyBase = { w, h, dpr: this.dpr, biome: biome.id, gradient };
    }
    c.fillStyle = this.skyBase.gradient;
    c.fillRect(0, 0, w, h);
    if (this.skyCloudLayer === undefined) this.skyCloudLayer = buildSkyCloudLayer(this.canvas.ownerDocument);
    if (this.skyCloudLayer) {
      const offsetX = this.reducedMotion ? 0 : Math.tanh(this.camera.x / 2700) * w * .065;
      const offsetY = this.reducedMotion ? 0 : Math.tanh(this.camera.y / 2000) * h * .056;
      c.drawImage(this.skyCloudLayer, -w * .075 - offsetX, -h * .068 - offsetY, w * 1.15, h * 1.136);
    }
    drawSkyStars(c, w, h, this.camera, this.reducedMotion);
  }

  /** 绘制 2D 回退模式下的玩家英雄、等级飞升星冕、六圣物环身特效与伴飞星宠。 */
  drawPlayer(c) {
    const p = this.player;
    const walking = !this.reducedMotion && Math.hypot(this.input.x, this.input.y) > .1 && this.state === 'playing';
    const pose = { facing: p.facing, walking };
    c.save();
    if (p.dashTime > 0 && !this.reducedMotion) {
      c.save(); c.globalAlpha = .34;
      drawSkull(c, p.x - (p.dashX || p.facing) * 14, p.y - (p.dashY || 0) * 14 - 11, 49, '#cbb8f5', this.characterId, this.time, this.level || 1, pose);
      c.restore();
    }
    if (p.invincible > 0) {
      c.globalAlpha = .83;
      creatureArc(c, p.x, p.y + 9, 19, 9, .2, 2.95, '#f0d7aaae', 1.9);
    }
    if (this.evolutions.has('aegis')) {
      c.strokeStyle = '#64f0c899'; c.lineWidth = 2.0; c.beginPath(); c.arc(p.x, p.y - 4, 36, 0, TAU); c.stroke();
    }
    if (this.evolutions.has('crimson')) {
      c.strokeStyle = '#ff6b9d99'; c.lineWidth = 1.8; c.beginPath(); c.arc(p.x, p.y + 4, 28, 0, TAU); c.stroke();
    }
    if (this.mode !== 'daily' && this.relicResonance?.totalTier > 0) {
      const resNodes = this.relicResonance.activeNodes || [];
      c.strokeStyle = this.relicResonance.pantheon ? '#ffe278cc' : (resNodes[0]?.color || '#ffd468') + 'aa';
      c.lineWidth = this.relicResonance.pantheon ? 2.4 : 1.8;
      c.beginPath(); c.arc(p.x, p.y - 7, 42, 0, TAU); c.stroke();
      const starCount = Math.min(6, Math.max(2, this.relicResonance.totalTier));
      for (let ri = 0; ri < starCount; ri++) {
        const ra = (this.reducedMotion ? 0 : this.time * 2.2) + (ri / starCount) * TAU;
        star2D(c, p.x + Math.cos(ra) * 42, p.y - 7 + Math.sin(ra) * 28, 5, 4.6, 1.9, resNodes[ri % Math.max(1, resNodes.length)]?.color || '#ffe278');
      }
    }
    if ((this.relicPlumeTimer || 0) > 0) {
      c.strokeStyle = '#64f0c8bb'; c.lineWidth = 2.0; c.beginPath(); c.arc(p.x, p.y - 6, 33, 0, TAU); c.stroke();
    }
    if ((this.relicBladeTimer || 0) > 0) {
      for (let bi = 0; bi < 4; bi++) {
        const ba = (this.reducedMotion ? 0 : this.time * 3.4) + (bi / 4) * TAU;
        star2D(c, p.x + Math.cos(ba) * 35, p.y - 6 + Math.sin(ba) * 24, 4, 5.2, 1.9, '#ffd468');
      }
    }
    if ((this.relicDrumTimer || 0) > 0) {
      for (let di = 0; di < 4; di++) {
        const da = -(this.reducedMotion ? 0 : this.time * 2.6) + (di / 4) * TAU;
        const dx = p.x + Math.cos(da) * 38, dy = p.y - 8 + Math.sin(da) * 25;
        ellipse(c, dx, dy, 5.5, 5.5, '#b892ff');
        star2D(c, dx, dy, 4, 3.6, 1.5, '#ffe898');
      }
    }
    if ((this.relicDragonTimer || 0) > 0) {
      for (let gi = 0; gi < 2; gi++) {
        const ga = (this.reducedMotion ? 0 : this.time * 3.1) + gi * Math.PI;
        star2D(c, p.x + Math.cos(ga) * 41, p.y - 10 + Math.sin(ga) * 26, 5, 6.5, 2.8, '#ff9f43', '#9ef6ff', 1.0);
      }
    }
    drawSkull(c, p.x, p.y - 13, 52, COLORS.bone, this.characterId, this.reducedMotion ? 0 : this.time, this.level || 1, pose);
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
      const cnt = Math.min(5, this.aegisCharges | 0);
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

  /** 绘制 2D 模式下的全部九相差异化魔物、星域纹章、王冠精英光环与多阶无限首领。 */
  drawEnemy(c, e) {
    c.save(); c.translate(e.x, e.y);
    const bob = this.reducedMotion ? 0 : Math.sin(e.age * 4.5) * 2.2;
    ellipse(c, 0, e.r * .68, e.r * .92, e.r * .34, '#05081866');
    c.strokeStyle = e.telegraph > 0 ? '#ff243be6' : e.elite ? '#ffd452cc' : (e.crestColor ? e.crestColor + '99' : '#ff334b88');
    c.lineWidth = e.telegraph > 0 ? 2.6 : e.elite ? 2.2 : 1.5;
    const pulse = this.reducedMotion ? 0 : Math.sin(this.time * 16) * 3;
    c.beginPath(); c.arc(0, 0, e.r + (e.telegraph > 0 ? 8 + pulse : 3), 0, TAU); c.stroke();
    if (e.telegraph > 0 && STARPORT_RUSHERS.has(e.kind) && (e.aimX || e.aimY)) {
      c.save();
      c.rotate(Math.atan2(e.aimY, e.aimX));
      const marker = e.r + 27;
      line(c, e.r + 10, 0, marker, 0, '#ffd0c1', 1.8);
      creaturePolygon(c, '#ffd0c1', [marker + 5, 0, marker - 2, -4.5, marker - 2, 4.5]);
      c.restore();
    }
    if (e.slow > 0) {
      for (let i = 0; i < 3; i++) {
        const sa = (this.reducedMotion ? 0 : this.time * 3) + i / 3 * TAU;
        ellipse(c, Math.cos(sa) * e.r * .9, Math.sin(sa) * e.r * .5, 3.2, 3.2, '#e6f9ff');
      }
    }
    c.translate(0, bob);
    if (e.flash > 0 && !this.reducedMotion) c.scale(1.08, .92);

    drawEnemyBody2D(c, e, this.time, this.reducedMotion);

    if (e.elite) {
      star2D(c, 0, -e.r - 9, 5, 6.2, 2.6, '#ffd452', '#fff8e0', 1.1);
    } else if (e.hazardTier > 1 && e.crestColor) {
      star2D(c, 0, -e.r - 6, 4, 3.8, 1.5, e.crestColor);
    }
    c.restore();
    if (!e.boss && e.hp < e.maxHp) {
      rounded(c, e.x - 13, e.y - e.r - 12, 26, 3.4, 1.7, '#2b1c28cc');
      rounded(c, e.x - 13, e.y - e.r - 12, Math.max(.1, 26 * e.hp / e.maxHp), 3.4, 1.7, e.elite ? '#ffd452' : '#ff596e');
    }
  }

  /** 销毁战局实例：取消动画帧、移除全局事件监听并安全关闭音频上下文。 */
  destroy() {
    this.destroyed = true; this.state = 'destroyed'; cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._resize); document.removeEventListener('visibilitychange', this._visibility);
    if (this.audio) this.audio.close().catch(() => {}); this.audio = null;
  }
}

/** 战斗和图鉴共用怪物本体，外层各自管理伤害指示与图鉴底座。 */
function drawEnemyBody2D(c, e, time, reducedMotion) {
  const creature = STARPORT_CREATURES.get(e.kind);
  const jaw = reducedMotion ? 0 : Math.abs(Math.sin(e.age * 9)) * 1.6;
  if (e.bossOrb) {
    ellipse(c, 0, 0, 14, 14, '#5ce8c244');
    c.strokeStyle = '#ffd86b'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.stroke();
    star2D(c, 0, 0, 6, 10.5, 4.8, e.flash > 0 ? '#ffffff' : '#5ce8c2', '#fff8e0', 1.2);
  } else if (e.goblin) {
    ellipse(c, -10, 2, 8.5, 9.5, '#e8a024');
    star2D(c, -11, 1, 5, 4.5, 2.0, '#fff4b8');
    rounded(c, -9, 1, 18, 12, 5, e.flash > 0 ? '#fff6dc' : '#f5b832');
    ellipse(c, 0, -6, 11.5, 10.5, '#fffaf0');
    ellipse(c, -4, -6, 2.6, 3.0, '#2b2038'); ellipse(c, 4, -6, 2.6, 3.0, '#2b2038');
  } else if (e.boss) {
    c.scale(e.r / 24, e.r / 24);
    const bossCol = e.flash > 0 ? '#fff0d2' : e.stage >= 4 ? (e.crestColor || '#ff9f43') : e.stage === 3 ? '#df3048' : e.stage === 2 ? '#c92862' : '#c42c52';
    if (e.stage >= 4) {
      c.strokeStyle = (e.crestColor || '#ffd468') + 'cc'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, -6, 30, 0, TAU); c.stroke();
    }
    if (e.enraged) {
      c.strokeStyle = '#ff4d6dd8'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, -6, 33.5, 0, TAU); c.stroke();
      for (let ri = 0; ri < 4; ri++) {
        const ra = -(reducedMotion ? 0 : time * 3.4) + (ri / 4) * TAU;
        star2D(c, Math.cos(ra) * 33.5, -6 + Math.sin(ra) * 33.5, 5, 4.8, 2.0, '#ff5e78', '#ffe278', .9);
      }
    }
    c.fillStyle = bossCol;
    c.beginPath(); c.moveTo(-19, -6); c.lineTo(-27, 29); c.lineTo(-9, 24); c.lineTo(0, 31); c.lineTo(13, 25); c.lineTo(28, 28); c.lineTo(20, -7); c.closePath(); c.fill();
    ellipse(c, 0, -8, 19, 18, e.flash > 0 ? '#fffaf0' : '#fff9ee');
    rounded(c, -10, 4 + jaw, 20, 9, 3, '#fff9ee');
    [-5, 0, 5].forEach(x => line(c, x, 5 + jaw, x, 12 + jaw, '#5c3844', 1.4));
    ellipse(c, -7.5, -8, 5.2, 5.8, '#361d2e'); ellipse(c, 7.5, -8, 5.2, 5.8, '#361d2e');
    ellipse(c, -7.5, -7.5, 2.8, 2.8, '#ff2442'); ellipse(c, 7.5, -7.5, 2.8, 2.8, '#ff2442');
    c.fillStyle = '#ffbe4d'; c.beginPath(); c.moveTo(-18, -22); c.lineTo(-21, -38); c.lineTo(-8, -29); c.lineTo(0, -42); c.lineTo(8, -29); c.lineTo(21, -38); c.lineTo(18, -22); c.closePath(); c.fill();
    line(c, 27, -14, 27, 26, '#7a5244', 3.2);
    ellipse(c, 27, -17 - (e.telegraph > 0 ? 4 : 0), 8.5, 8.5, '#c9284c');
    star2D(c, 30, -27 - (e.telegraph > 0 ? 4 : 0), 5, 5.4, 2.4, '#ffe855');
  } else if (e.kind === 'sentinel') {
    // 星铠重盾卫：皇家蓝重甲配鎏金星十字巨塔盾
    rounded(c, -12, -4, 24, 18, 6, e.flash > 0 ? '#ffe8d2' : '#2e68b8');
    ellipse(c, 0, -9, 11.5, 10.8, '#fffaf2');
    ellipse(c, -3.8, -9, 2.5, 2.8, '#52b8ff'); ellipse(c, 3.8, -9, 2.5, 2.8, '#52b8ff');
    ctxHelmCrest(c, '#ffd86b');
    rounded(c, -16, -2, 17, 21, 4, '#244e96');
    c.strokeStyle = '#ffd86b'; c.lineWidth = 2.2; c.strokeRect(-15, -1, 15, 19);
    line(c, -7.5, 1, -7.5, 16, '#ffe694', 2.0); line(c, -13, 8.5, -2, 8.5, '#ffe694', 2.0);
  } else if (e.kind === 'wraith') {
    // 裂空星镰灵：幽紫星雾斗篷与左右双弯新月紫晶星镰
    c.fillStyle = e.flash > 0 ? '#ffe8d2' : '#8c2878';
    c.beginPath(); c.moveTo(-13, -4); c.lineTo(-18, 16); c.lineTo(0, 12); c.lineTo(18, 16); c.lineTo(13, -4); c.closePath(); c.fill();
    ellipse(c, 0, -7, 10.8, 10.2, '#fffaf2');
    ellipse(c, -3.6, -7, 2.6, 2.9, '#ff4ec8'); ellipse(c, 3.6, -7, 2.6, 2.9, '#ff4ec8');
    c.strokeStyle = '#ff96e8'; c.lineWidth = 2.8;
    c.beginPath(); c.arc(-15, -2, 10, .6, 2.6); c.stroke();
    c.beginPath(); c.arc(15, -2, 10, .5, 2.5); c.stroke();
  } else if (e.kind === 'prism') {
    // 棱镜星核兽：双环旋转黄铜星轨包裹悬浮翡翠三棱晶核
    const rot = reducedMotion ? 0 : e.age * 2.2;
    c.save(); c.rotate(rot);
    c.strokeStyle = '#ffd86b'; c.lineWidth = 2.2;
    c.beginPath(); c.ellipse(0, 0, 18, 9, .45, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 18, 9, -.45, 0, TAU); c.stroke();
    c.restore();
    star2D(c, 0, 0, 6, 12.5, 6.2, e.flash > 0 ? '#ffffff' : '#5ce8c2', '#fff8e6', 1.4);
    ellipse(c, 0, 0, 4.5, 4.5, '#ffffff');
  } else if (e.kind === 'valkyrie') {
    // 星焰羽刃姬：鎏金双翼与绯金战甲女武神
    const flap = reducedMotion ? 0 : Math.sin(e.age * 6.5) * 3.8;
    c.fillStyle = '#ffd878';
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * 7, -3); c.lineTo(sx * 24, -15 + flap); c.lineTo(sx * 19, 4 + flap); c.closePath(); c.fill();
    }
    rounded(c, -10, -2, 20, 16, 5, e.flash > 0 ? '#fff2e6' : '#e03e80');
    ellipse(c, 0, -8, 10.8, 10.2, '#fffaf2');
    ellipse(c, -3.5, -8, 2.4, 2.8, '#ff4892'); ellipse(c, 3.5, -8, 2.4, 2.8, '#ff4892');
    ctxHelmCrest(c, '#ffd878');
  } else if (e.kind === 'colossus') {
    // 星岩巨像兵：黑曜重甲发条巨像配环身可碎裂星岩护盾
    rounded(c, -15, -6, 30, 22, 6, e.flash > 0 ? '#fff2e6' : '#3a2d5c');
    ellipse(c, 0, 4, 6.2, 6.2, '#ffd878');
    ellipse(c, 0, -11, 11.8, 10.6, '#f4ecff');
    ellipse(c, -4, -11, 2.6, 2.8, '#a68cff'); ellipse(c, 4, -11, 2.6, 2.8, '#a68cff');
    const shields = Math.max(0, e.rockShields | 0);
    for (let si = 0; si < shields; si++) {
      const sa = (reducedMotion ? 0 : e.age * 2.4) + (si / 3) * TAU;
      rounded(c, Math.cos(sa) * 23 - 4, Math.sin(sa) * 16 - 5, 8, 10, 2.5, '#a68cff');
    }
  } else if (e.kind === 'leviathan') {
    // 虚空星鲲灵：双翼流光极光巨鲲
    const fin = reducedMotion ? 0 : Math.sin(e.age * 4.2) * 3.5;
    c.fillStyle = e.flash > 0 ? '#ffffff' : '#1b8cc4';
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * 6, -2); c.quadraticCurveTo(sx * 26, -8 + fin, sx * 24, 9 + fin); c.quadraticCurveTo(sx * 11, 7, sx * 6, 5); c.closePath(); c.fill();
    }
    ellipse(c, 0, 0, 14.5, 10.5, e.flash > 0 ? '#ffffff' : '#38e8ff');
    ellipse(c, -4.5, -2, 2.2, 2.4, '#fffbe6'); ellipse(c, 4.5, -2, 2.2, 2.4, '#fffbe6');
    star2D(c, 0, -11, 4, 5.2, 2.2, '#ffe885');
  } else if (creature) {
    const movement = reducedMotion ? 0 : Math.sin(e.age * 4.5 + e.id) * 2;
    const charge = e.telegraph > 0 ? '#fff4d8' : creature.color;
    creature.draw(c, e.flash > 0 ? '#fff4dc' : creature.color, charge, movement);
  } else if (e.kind === 'ghost') {
    rounded(c, -10, 2, 20, 12, 5, e.flash > 0 ? '#ffe8d2' : '#dc3050');
    line(c, -5, 5, 5, 12, '#fffaf2', 2.0); line(c, 5, 5, -5, 12, '#fffaf2', 2.0);
    ellipse(c, 0, -6, 13.5, 12.5, e.flash > 0 ? '#ffffff' : '#fffaf2');
    rounded(c, -7.5, 2 + jaw, 15, 6.5, 2.5, '#fffaf2');
    [-3.5, 0, 3.5].forEach(x => line(c, x, 3.5 + jaw, x, 8 + jaw, '#5c3844', 1.2));
    ellipse(c, -4.8, -6, 3.4, 3.8, '#ff2442'); ellipse(c, 4.8, -6, 3.4, 3.8, '#ff2442');
    line(c, -8.5, -10.5, -2, -8.5, '#3d1c2e', 1.8); line(c, 8.5, -10.5, 2, -8.5, '#3d1c2e', 1.8);
  } else if (e.kind === 'bat') {
    const flap = reducedMotion ? 0 : Math.sin(e.age * 14) * 6.5;
    c.fillStyle = '#ff7b38'; c.beginPath();
    c.moveTo(-8, 0); c.quadraticCurveTo(-22, -14 - flap, -24, 2); c.lineTo(-14, 6); c.lineTo(-8, 3);
    c.moveTo(8, 0); c.quadraticCurveTo(22, -14 - flap, 24, 2); c.lineTo(14, 6); c.lineTo(8, 3); c.fill();
    ellipse(c, 0, 1, 11.8, 11.8, e.flash > 0 ? '#ffe8d2' : '#c9284c');
    line(c, -11.5, 2, 11.5, 2, '#ffbe42', 2.4);
    ellipse(c, -4, -1, 2.4, 2.8, '#ffe855'); ellipse(c, 4, -1, 2.4, 2.8, '#ffe855');
    rounded(c, -3.5, -13.5, 7, 3.5, 1.2, '#f2c46d');
    line(c, 0, -13.5, 4, -18.5, '#e5cfa4', 2.0);
    star2D(c, 4.8, -19.5, 5, 5.4, 2.4, '#ffe855', '#ff3b30', 1);
  } else if (e.kind === 'slime') {
    const sq = reducedMotion ? 0 : Math.sin(e.age * 6.5) * .08;
    c.scale(1 + sq, 1 - sq);
    for (let k = 0; k < 8; k++) {
      const ka = k / 8 * TAU + (reducedMotion ? 0 : e.age * 1.2);
      c.save(); c.rotate(ka); c.fillStyle = k % 2 === 0 ? '#ff4757' : '#ffd452';
      c.beginPath(); c.moveTo(-3.4, -14); c.lineTo(0, -22.5); c.lineTo(3.4, -14); c.closePath(); c.fill(); c.restore();
    }
    ellipse(c, 0, 0, 15.5, 14.8, e.flash > 0 ? '#ffe8d2' : '#ea582c');
    line(c, -16, 0, 16, 0, '#f6c85f', 2.2);
    star2D(c, 0, -18.5, 5, 4.8, 2.1, '#ffe855');
    ellipse(c, 0, 0, 7.2, 6.6, '#fffaf2');
    ellipse(c, -2.5, -0.5, 1.8, 2.0, '#ff2442'); ellipse(c, 2.5, -0.5, 1.8, 2.0, '#ff2442');
  } else if (e.kind === 'mage') {
    const heave = e.telegraph > 0 ? 5.5 : 0;
    const bRad = e.telegraph > 0 ? 8.2 : 6.8;
    c.fillStyle = e.flash > 0 ? '#ffe8d2' : '#b23ad8';
    c.beginPath(); c.moveTo(-14, 14); c.lineTo(-10, -2); c.lineTo(10, -2); c.lineTo(14, 14); c.closePath(); c.fill();
    ellipse(c, 0, -6, 10.5, 10, '#fffaf2');
    ellipse(c, -3.5, -6, 2.5, 2.8, '#ff3878'); ellipse(c, 3.5, -6, 2.5, 2.8, '#ff3878');
    c.fillStyle = '#9828c4'; c.beginPath(); c.moveTo(-16, -13); c.lineTo(0, -30); c.lineTo(16, -13); c.closePath(); c.fill();
    line(c, -11, -13, 11, -13, '#ffd86b', 2.2);
    ellipse(c, -14, -4 - heave, bRad, bRad, '#c9284c'); star2D(c, -12, -12.5 - heave, 5, 4.6, 2.0, '#ffe855');
    line(c, 15, -12, 14, 14, '#7d5c52', 2.2); ellipse(c, 15, -14, 4.5, 4.5, '#fffaf2');
  } else {
    if (e.telegraph > 0 && !reducedMotion) c.translate(Math.sin(time * 42) * 1.6, 0);
    rounded(c, -15, -15, 30, 30, 9, e.flash > 0 ? '#ffe8d2' : '#ef3b39');
    line(c, -14, -6, 14, -6, '#ffd452', 3.0); line(c, -14, 7, 14, 7, '#ffd452', 3.0);
    star2D(c, 2, -20, 5, e.telegraph > 0 ? 6.4 : 5.2, 2.5, '#ffe855', '#ff3b30', 1);
    c.fillStyle = '#ffd996'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-21, -15); c.lineTo(-14, 4); c.moveTo(10, -4); c.lineTo(21, -15); c.lineTo(14, 4); c.fill();
    ellipse(c, 0, 1, 9.8, 9.2, '#fffaf2');
    ellipse(c, -3.5, 1, 2.4, 2.6, '#ff1f3d'); ellipse(c, 3.5, 1, 2.4, 2.6, '#ff1f3d');
  }
}

/** 在图鉴画布绘制一种在籍怪物或指定阶段的首领，返回是否绘制成功。 */
export function renderEnemyPortrait2D(canvas, enemyId = 'ghost', time = 0, bossStage = 3) {
  const boss = enemyId === 'boss';
  if (!boss && !Object.hasOwn(ENEMY_BASE_STATS, enemyId)) return false;
  const { width, height } = canvas || {};
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) return false;
  const c = canvas.getContext?.('2d');
  if (!c) return false;

  const age = Number.isFinite(time) && time > 0 ? time : 0;
  const stage = boss ? Math.max(1, Number.isFinite(bossStage) ? Math.trunc(bossStage) : 3) : 1;
  const enemy = {
    id: 0, kind: enemyId, boss, stage, age,
    r: boss ? 24 : ENEMY_BASE_STATS[enemyId][2],
    crestColor: boss ? getInfiniteBossProfile(stage).color : undefined,
    rockShields: enemyId === 'colossus' ? 3 : 0,
  };
  const scale = Math.min(width / (boss ? 82 : 56), height / (boss ? 99 : 59));
  const tint = getEnemyElementProfile(enemyId).color;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, width, height);
  c.translate(width * .5, height * .56);
  c.scale(scale, scale);
  const baseY = boss ? 29 : Math.max(13, enemy.r * .84);
  const baseWidth = boss ? 29 : 22;
  ellipse(c, 0, baseY, baseWidth, 4.8, '#080e2eaf');
  creatureArc(c, 0, baseY, baseWidth - 1, 4.5, .2, 2.95, tint + '96', 1.2);
  c.translate(0, Math.sin(age * 4.5) * 1.35);
  drawEnemyBody2D(c, enemy, age, age === 0);
  c.restore();
  return true;
}

/** 读取符文方尖碑当前占领进度并钳制在 [0, 1] 区间。 */
function obProgress(ob) {
  return clamp(Number(ob?.progress) || 0, 0, 1);
}

/** 绘制 2D 重盾铁卫头顶鎏金头盔羽冠细节。 */
function ctxHelmCrest(c, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-8, -18); c.lineTo(0, -27); c.lineTo(8, -18);
  c.closePath();
  c.fill();
}

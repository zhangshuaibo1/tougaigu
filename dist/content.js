// TOUGAIGU: original game content and browser-local progression.
// Storage is deliberately local. These scores are not a global leaderboard.
import { composeWalletWrite, PAYMENT_ORDER_NO, projectWallet, rememberWalletWrite } from './paid-delivery.js';
export const SAVE_KEY = 'tougaigu.save.v1';
const WALLET_LIMIT = 100_000_000;
const SURVIVOR_WALLET = [['bones', null, WALLET_LIMIT]];
const IMPORT_LIMIT = 256_000;
const MODES = new Set(['standard', 'endless', 'daily']);

export const CHARACTERS = [
  { id: 'bone', name: '小骨', title: '皇冠萌团子', description: '披着暖金晨曦披风、挥着星星骨棒的皇冠萌团子。生命更高，飞弹更有力。', color: '#ffd878', unlockCost: 0, health: 110, attack: 20, speed: 185, talent: '结实骨架', shortDescription: '均衡 · 高生命' },
  { id: 'witch', name: '骨巫', title: '星帽小魔女', description: '戴着樱粉流光大星帽的小魔女，开局自带一颗守护小星星环绕。', color: '#ff85b8', unlockCost: 180, health: 85, attack: 17, speed: 180, talent: '初始守护星环', shortDescription: '法术 · 环绕流' },
  { id: 'rogue', name: '夜骨', title: '蜜桃兔疾行者', description: '竖着暖橘蜜桃兔耳兜帽的小快腿，流星刚划过星海就已经溜远啦。', color: '#ff9f68', unlockCost: 320, health: 90, attack: 17, speed: 215, talent: '迅捷冲刺与暴击', shortDescription: '敏捷 · 暴击流' },
];

export const UPGRADES = [
  { id: 'damage', name: '硬骨头', description: '白骨飞弹伤害提高 20%。再硬一点，就能打穿黑夜。', type: 'power', max: 5, icon: 'bone', color: '#efaa70' },
  { id: 'haste', name: '手速超度', description: '攻击速度提高 15%。让怪物少等一会儿。', type: 'power', max: 5, icon: 'bolt', color: '#efaa70' },
  { id: 'speed', name: '脚底抹油', description: '移动速度提高 8%。留得青骨在，不怕墓园宽。', type: 'survival', max: 5, icon: 'wind', color: '#a7dac3' },
  { id: 'vitality', name: '加一根肋骨', description: '最大生命提高 22，并立即恢复 22 点生命。', type: 'survival', max: 5, icon: 'heart', color: '#a7dac3' },
  { id: 'regen', name: '骨头也会长', description: '每秒恢复 0.18 点生命。慢慢来，还能再活一会。', type: 'survival', max: 5, icon: 'sprout', color: '#a7dac3' },
  { id: 'magnet', name: '招魂磁铁', description: '拾取范围增加 30。灵魂会自己找上门。', type: 'survival', max: 5, icon: 'magnet', color: '#a7dac3' },
  { id: 'multishot', name: '一骨三连', description: '每次攻击多发射一枚白骨飞弹。多一根，多一份安心。', type: 'weapon', max: 3, icon: 'arrows', color: '#b9a2f5' },
  { id: 'pierce', name: '穿骨而过', description: '飞弹可以额外穿透一个敌人。前排也挡不住。', type: 'weapon', max: 3, icon: 'arrow', color: '#b9a2f5' },
  { id: 'crit', name: '会心一骨', description: '暴击率增加 8 个百分点。偶尔，狠狠地幸运一下。', type: 'power', max: 5, icon: 'spark', color: '#efaa70' },
  { id: 'orbit', name: '灵魂环绕', description: '增加一颗环绕你的护身骷髅，触碰敌人时造成伤害。', type: 'weapon', max: 4, icon: 'orbit', color: '#b9a2f5' },
  { id: 'lightning', name: '天打雷劈', description: '定期释放连锁闪电。升级提高伤害，并电到更多敌人。', type: 'weapon', max: 4, icon: 'lightning', color: '#b9a2f5' },
  { id: 'blast', name: '原地散架', description: '击败敌人时有概率引发爆炸。升级扩大威力与范围。', type: 'weapon', max: 4, icon: 'burst', color: '#b9a2f5' },
  { id: 'freeze', name: '冷到骨子里', description: '白骨飞弹使敌人减速。升级提高减速效果与持续时间。', type: 'weapon', max: 4, icon: 'snow', color: '#b9a2f5' },
  { id: 'vampirism', name: '借点阳寿', description: '每击败一个敌人，恢复 0.15 点生命。以战养骨。', type: 'survival', max: 5, icon: 'drop', color: '#a7dac3' },
  { id: 'shield', name: '祖传锅盖', description: '获得能抵挡一次伤害的护盾。升级缩短护盾恢复时间。', type: 'survival', max: 4, icon: 'shield', color: '#a7dac3' },
  { id: 'luck', name: '祖坟冒青烟', description: '获得的经验提高 8%，恢复道具更容易出现。', type: 'power', max: 5, icon: 'clover', color: '#efaa70' },
  { id: 'range', name: '长骨远虑', description: '飞弹射程提高 12%。把麻烦解决在远处。', type: 'power', max: 5, icon: 'target', color: '#efaa70' },
  { id: 'size', name: '大骨熬汤', description: '飞弹体积增加 15%。这么大一根，总能打中。', type: 'power', max: 5, icon: 'expand', color: '#efaa70' },
];

export const SYNERGIES = [
  { id: 'soul-ring', name: '灵魂星环', description: '更多星火绕着你转。', requirements: { orbit: 4, speed: 3 }, color: '#b9a2f5' },
  { id: 'thunder', name: '雷霆共鸣', description: '让墓园听见你的心跳。', requirements: { lightning: 4, haste: 3 }, color: '#a7dac3' },
  { id: 'bone-storm', name: '白骨风暴', description: '把白骨飞弹变成一场风暴。', requirements: { damage: 5, multishot: 3 }, color: '#efaa70' },
  { id: 'frost-nova', name: '极寒星爆', description: '击败减速目标必触发大范围冰星连环超新星。', requirements: { freeze: 4, blast: 4 }, color: '#7ee4ff' },
];

export const META_UPGRADES = [
  { id: 'damage', name: '骨质强化', description: '每级提高 4% 初始伤害。', baseCost: 40, max: 5, color: '#efaa70', icon: 'bone' },
  { id: 'vitality', name: '厚实骨架', description: '每级增加 8 点初始生命。', baseCost: 40, max: 5, color: '#a7dac3', icon: 'heart' },
  { id: 'haste', name: '灵巧关节', description: '每级提高 3% 初始攻击速度。', baseCost: 50, max: 5, color: '#efaa70', icon: 'bolt' },
  { id: 'magnet', name: '招魂体质', description: '每级增加 10 点初始拾取范围。', baseCost: 35, max: 5, color: '#b9a2f5', icon: 'magnet' },
  { id: 'luck', name: '祖先保佑', description: '每级提高 2% 经验获取。', baseCost: 60, max: 5, color: '#a7dac3', icon: 'clover' },
];

export const ACHIEVEMENTS = [
  { id: 'first_run', name: '第一次散架', description: '完成第一场至少 15 秒的冒险。', reward: 30, icon: 'flag' },
  { id: 'kill100', name: '墓园清洁工', description: '累计击败 100 个敌人。', reward: 35, icon: 'spark' },
  { id: 'kill1000', name: '今晚不太平', description: '累计击败 1,000 个敌人。', reward: 100, icon: 'moon' },
  { id: 'boss1', name: '大块头也散架', description: '击败你的第一个首领。', reward: 60, icon: 'crown' },
  { id: 'level10', name: '骨骼惊奇', description: '在一场冒险中达到 10 级。', reward: 50, icon: 'bolt' },
  { id: 'survive180', name: '夜还很长', description: '在墓园坚持至少 3 分钟。', reward: 50, icon: 'clock' },
  { id: 'win', name: '等到天亮', description: '完成一次墓园突围或每日挑战。', reward: 120, icon: 'sun' },
  { id: 'allheroes', name: '一家人，骨骨齐齐', description: '解锁全部 3 位角色。', reward: 80, icon: 'group' },
];

export const ENEMIES = [
  { id: 'ghost', name: '小骷髅兵', title: '红眼呆萌骷髅', description: '披着交叉骨纹小斗篷、瞪着红宝石眼睛咔哒咔哒追过来的小骷髅！', tip: '留意脚下红色危险圈，绕着星盘外圈放风筝。', color: '#ff6b81' },
  { id: 'bat', name: '飞翼炸弹', title: '插翅引信圆弹', description: '长着小恶魔翅膀、头顶引信嘶嘶冒大火星的黑色圆滚滚炸弹怪！', tip: '保持移动，必要时空格冲刺穿出炸弹包围。', color: '#ff5263' },
  { id: 'slime', name: '海胆地雷', title: '八刺骷髅水雷', description: '浑身长满红黄警示尖刺、正面嵌着白骷髅徽章的弹跳大海胆雷！', tip: '持续火力压制，千万别贴上它的尖刺圈。', color: '#ffd452' },
  { id: 'mage', name: '掷弹骨巫', title: '举弹骷髅巫师', description: '戴着巫师尖帽的白骷髅，高举点燃的圆炸弹远远朝你抛投！', tip: '紧盯飞来的冒火花圆炸弹，横向走位躲避。', color: '#ff7aa2' },
  { id: 'charger', name: '火药桶怪', title: '红桶角骷髅车', description: '鲜红黄条纹 TNT 火药桶顶着带角白骷髅盾，红圈闪烁就会猛冲撞人！', tip: '看到脚下尖刺红圈亮起时立刻向侧面闪避。', color: '#ff4757' },
  { id: 'boss', name: '炸弹骨王', title: '巨型骷髅魔王', description: '头戴金冠、挥舞巨型引信炸弹与红眼角骷髅弹幕的三阶段大魔王！', tip: '观察红色蓄力圈，从带角骷髅弹幕的缝隙穿过。', color: '#ffbe4d' },
];

const charIds = new Set(CHARACTERS.map((item) => item.id));
const achievementIds = new Set(ACHIEVEMENTS.map((item) => item.id));
const metaById = new Map(META_UPGRADES.map((item) => [item.id, item]));
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const number = (value, fallback = 0, maximum = WALLET_LIMIT, minimum = 0) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(minimum, Math.min(maximum, value)) : fallback;
const integer = (value, fallback = 0, maximum = WALLET_LIMIT, minimum = 0) => Math.floor(number(value, fallback, maximum, minimum));
const objectField = (object, key) => isRecord(object) && own(object, key) && isRecord(object[key]) ? object[key] : {};
const arrayField = (object, key) => isRecord(object) && own(object, key) && Array.isArray(object[key]) ? object[key] : [];

/** createDefaultSave：创建并初始化模块实例或结构化数据对象。 */
export function createDefaultSave() {
  return {
    version: 1,
    bones: 0,
    selectedCharacter: 'bone',
    unlockedCharacters: ['bone'],
    meta: { damage: 0, vitality: 0, haste: 0, magnet: 0, luck: 0 },
    stats: { runs: 0, kills: 0, bosses: 0, bestScore: 0, bestTime: 0, wins: 0, maxLevel: 1 },
    achievements: [],
    history: [],
    dailyBests: {},
    settings: { sound: true, reducedMotion: false },
  };
}

/** validDailyKey：封装当前模块的子流程逻辑并维护边界安全。 */
function validDailyKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = new Date(`${key}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key;
}

/** sanitizeHistory：封装当前模块的子流程逻辑并维护边界安全。 */
function sanitizeHistory(item) {
  if (!isRecord(item) || !MODES.has(item.mode) || !charIds.has(item.characterId)) return null;
  const timestamp = typeof item.at === 'string' ? new Date(item.at) : null;
  if (!timestamp || !Number.isFinite(timestamp.getTime())) return null;
  return {
    id: typeof item.id === 'string' ? item.id.slice(0, 128) : '',
    at: timestamp.toISOString(), mode: item.mode, characterId: item.characterId,
    time: number(item.time, 0, 86_400), kills: integer(item.kills, 0, 1_000_000),
    level: integer(item.level, 1, 500, 1), score: integer(item.score, 0, 1_000_000_000),
    bosses: integer(item.bosses, 0, 10_000), won: item.won === true,
    seed: integer(item.seed, 0, 0xffffffff), earned: integer(item.earned, 0, 100_000),
  };
}

/** Return a fresh, whitelisted v1 save. Invalid containers/versions throw. */
/** 校验并返回白名单化的《再活一局》v1 存档对象；遇到非法结构时抛出异常。 */
export function validateSave(raw) {
  if (!isRecord(raw) || !own(raw, 'version') || raw.version !== 1) {
    throw new Error('这不是可读取的头盖骨存档，或存档版本暂不支持。');
  }
  const save = createDefaultSave();
  save.bones = integer(own(raw, 'bones') ? raw.bones : 0);
  if (typeof raw.lastPaymentOrder === 'string' && PAYMENT_ORDER_NO.test(raw.lastPaymentOrder)) {
    save.lastPaymentOrder = raw.lastPaymentOrder;
    save.paymentRevision = integer(raw.paymentRevision);
    save.purchasedBoneCredit = integer(raw.purchasedBoneCredit, 0, Number.MAX_SAFE_INTEGER);
  }
  save.unlockedCharacters = ['bone', ...new Set(arrayField(raw, 'unlockedCharacters').filter((id) => charIds.has(id) && id !== 'bone'))];
  save.selectedCharacter = save.unlockedCharacters.includes(raw.selectedCharacter) ? raw.selectedCharacter : 'bone';
  const meta = objectField(raw, 'meta');
  for (const item of META_UPGRADES) save.meta[item.id] = integer(own(meta, item.id) ? meta[item.id] : 0, 0, item.max);
  const stats = objectField(raw, 'stats');
  const ceilings = { runs: 10_000_000, kills: 1_000_000_000, bosses: 10_000_000, bestScore: 1_000_000_000, bestTime: 86_400, wins: 10_000_000, maxLevel: 500 };
  for (const key of Object.keys(save.stats)) {
    save.stats[key] = integer(own(stats, key) ? stats[key] : save.stats[key], save.stats[key], ceilings[key], key === 'maxLevel' ? 1 : 0);
  }
  save.stats.wins = Math.min(save.stats.wins, save.stats.runs);
  save.achievements = [...new Set(arrayField(raw, 'achievements').filter((id) => achievementIds.has(id)))];
  save.history = arrayField(raw, 'history').slice(0, 20).map(sanitizeHistory).filter(Boolean);
  const daily = objectField(raw, 'dailyBests');
  for (const key of Object.keys(daily).filter(validDailyKey).sort().slice(-30)) {
    const item = daily[key];
    if (!isRecord(item)) continue;
    save.dailyBests[key] = {
      score: integer(item.score, 0, 1_000_000_000), time: number(item.time, 0, 86_400),
      kills: integer(item.kills, 0, 1_000_000), level: integer(item.level, 1, 500, 1),
      seed: integer(item.seed, 0, 0xffffffff),
    };
  }
  const settings = objectField(raw, 'settings');
  save.settings.sound = typeof settings.sound === 'boolean' ? settings.sound : true;
  save.settings.reducedMotion = typeof settings.reducedMotion === 'boolean' ? settings.reducedMotion : false;
  return save;
}

/** browserStorage：封装当前模块的子流程逻辑并维护边界安全。 */
function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

// 读取游戏进度与独立付款权益合成的骨片余额。
export function loadSave(storage) {
  try {
    const source = storage === undefined ? browserStorage() : storage;
    const text = source?.getItem(SAVE_KEY);
    const raw = text && text.length <= IMPORT_LIMIT ? JSON.parse(text) : null;
    return projectWallet(raw ? validateSave(raw) : createDefaultSave(), raw, source, SURVIVOR_WALLET);
  } catch {
    return createDefaultSave();
  }
}

// 写入本局对骨片的净增减，保留较早或同时交付的付款权益。
export function persistSave(save, storage) {
  try {
    const target = storage === undefined ? browserStorage() : storage;
    if (!target || typeof target.setItem !== 'function') return false;
    const latest = JSON.parse(target.getItem(SAVE_KEY) ?? 'null');
    // 旧进度以正式存档校验后的骨片为起点，空白档从零开始。
    const normalizeLatest = raw => raw === null ? createDefaultSave() : validateSave(raw);
    const next = composeWalletWrite(save, validateSave(save), latest, normalizeLatest, target, SURVIVOR_WALLET);
    target.setItem(SAVE_KEY, JSON.stringify(next));
    rememberWalletWrite(save, next, SURVIVOR_WALLET);
    return true;
  } catch {
    return false;
  }
}

/** metaCost：封装当前模块的子流程逻辑并维护边界安全。 */
export function metaCost(id, level) {
  const item = metaById.get(id);
  if (!item) return Infinity;
  const current = integer(level, 0, item.max);
  if (current >= item.max) return Infinity;
  return Math.ceil(item.baseCost * (1.65 ** current) / 5) * 5;
}

/** buyMeta：封装当前模块的子流程逻辑并维护边界安全。 */
export function buyMeta(save, id) {
  const item = metaById.get(id);
  if (!item || !save || !isRecord(save.meta)) return { ok: false, reason: '找不到这项强化。' };
  const level = integer(save.meta[id], 0, item.max);
  if (level >= item.max) return { ok: false, reason: '这项强化已经满级。' };
  const cost = metaCost(id, level);
  if (!Number.isFinite(save.bones) || save.bones < cost) return { ok: false, reason: `还需要 ${Math.max(0, cost - integer(save.bones))} 骨片。` };
  save.bones = integer(save.bones) - cost;
  save.meta[id] = level + 1;
  return { ok: true, cost, level: level + 1 };
}

/** achievementReached：封装当前模块的子流程逻辑并维护边界安全。 */
function achievementReached(save, id) {
  const s = save.stats;
  switch (id) {
    case 'first_run': return s.runs >= 1;
    case 'kill100': return s.kills >= 100;
    case 'kill1000': return s.kills >= 1000;
    case 'boss1': return s.bosses >= 1;
    case 'level10': return s.maxLevel >= 10;
    case 'survive180': return s.bestTime >= 180;
    case 'win': return s.wins >= 1;
    case 'allheroes': return CHARACTERS.every((hero) => save.unlockedCharacters.includes(hero.id));
    default: return false;
  }
}

/** awardAchievements：封装当前模块的子流程逻辑并维护边界安全。 */
function awardAchievements(save) {
  const unlocked = ACHIEVEMENTS.filter((item) => !save.achievements.includes(item.id) && achievementReached(save, item.id));
  const earned = unlocked.reduce((total, item) => total + item.reward, 0);
  save.achievements.push(...unlocked.map((item) => item.id));
  save.bones = Math.min(WALLET_LIMIT, save.bones + earned);
  return { earned, unlockedAchievements: unlocked.map((item) => item.id) };
}

/** unlockCharacter：记录玩家交互事件并幂等推进存档进度状态。 */
export function unlockCharacter(save, id) {
  const hero = CHARACTERS.find((item) => item.id === id);
  if (!hero || !save || !Array.isArray(save.unlockedCharacters)) return { ok: false, reason: '还没有发现这位伙伴。' };
  if (save.unlockedCharacters.includes(id)) return { ok: false, reason: '这位伙伴已经加入队伍。' };
  if (!Number.isFinite(save.bones) || save.bones < hero.unlockCost) return { ok: false, reason: `还需要 ${Math.max(0, hero.unlockCost - integer(save.bones))} 骨片。` };
  save.bones = integer(save.bones) - hero.unlockCost;
  save.unlockedCharacters.push(id);
  return { ok: true, cost: hero.unlockCost, ...awardAchievements(save) };
}

/** getDailyKey：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyKey(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  if (!Number.isFinite(value.getTime())) throw new Error('每日挑战日期无效。');
  return value.toISOString().slice(0, 10);
}

/** getDailySeed：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailySeed(date = new Date()) {
  const text = `tougaigu:daily:v1:${getDailyKey(date)}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
}

/** recordRun：记录玩家交互事件并幂等推进存档进度状态。 */
export function recordRun(save, result) {
  if (!isRecord(result) || !MODES.has(result.mode) || !charIds.has(result.characterId)) {
    return { earned: 0, unlockedAchievements: [], qualified: false, reason: '本局数据无效。' };
  }
  const suppliedId = typeof result.runId === 'string' ? result.runId.slice(0, 128) : typeof result.id === 'string' ? result.id.slice(0, 128) : '';
  if (suppliedId && save.history.some((run) => run.id === suppliedId)) {
    return { earned: 0, unlockedAchievements: [], qualified: false, reason: '本局已经结算。' };
  }
  const time = number(result.time, 0, 86_400);
  const kills = integer(result.kills, 0, 1_000_000);
  const bosses = integer(result.bosses, 0, 10_000);
  const level = integer(result.level, 1, 500, 1);
  const score = integer(result.score, 0, 1_000_000_000);
  const seed = integer(result.seed, 0, 0xffffffff);
  const won = result.won === true && result.mode !== 'endless' && time >= 300 && bosses >= 1;
  const qualified = time >= 15;
  const now = new Date();
  let earned = 0;
  let unlockedAchievements = [];
  if (qualified) {
    const reward = Math.min(10_000, Math.floor(time / 4) + Math.floor(kills / 6) + bosses * 30 + (won ? 100 : 0));
    const previousWallet = save.bones;
    save.bones = Math.min(WALLET_LIMIT, save.bones + reward);
    earned = save.bones - previousWallet;
    save.stats.runs = Math.min(10_000_000, save.stats.runs + 1);
    save.stats.kills = Math.min(1_000_000_000, save.stats.kills + kills);
    save.stats.bosses = Math.min(10_000_000, save.stats.bosses + bosses);
    save.stats.bestScore = Math.max(save.stats.bestScore, score);
    save.stats.bestTime = Math.max(save.stats.bestTime, time);
    save.stats.maxLevel = Math.max(save.stats.maxLevel, level);
    if (won) save.stats.wins = Math.min(10_000_000, save.stats.wins + 1);
    const beforeAchievementWallet = save.bones;
    const awarded = awardAchievements(save);
    earned += save.bones - beforeAchievementWallet;
    unlockedAchievements = awarded.unlockedAchievements;
    if (result.mode === 'daily') {
      const day = validDailyKey(result.dailyKey) ? result.dailyKey : getDailyKey(now);
      const previous = save.dailyBests[day];
      if (!previous || score > previous.score || (score === previous.score && time > previous.time)) {
        save.dailyBests[day] = { score, time, kills, level, seed };
      }
      const keep = new Set(Object.keys(save.dailyBests).filter(validDailyKey).sort().slice(-30));
      for (const key of Object.keys(save.dailyBests)) if (!keep.has(key)) delete save.dailyBests[key];
    }
  }
  save.history.unshift({
    id: suppliedId, at: now.toISOString(), mode: result.mode, characterId: result.characterId,
    time, kills, level, score, bosses, won, seed, earned,
  });
  save.history.length = Math.min(save.history.length, 20);
  return { earned, unlockedAchievements, qualified, reason: qualified ? undefined : '坚持满 15 秒即可获得本局成长奖励。' };
}

/** exportSave：校验并持久化当前进度数据到本地存储或导出结构。 */
export function exportSave(save) {
  return JSON.stringify(validateSave(save), null, 2);
}

/** importSave：封装当前模块的子流程逻辑并维护边界安全。 */
export function importSave(text) {
  if (typeof text !== 'string' || text.length > IMPORT_LIMIT) throw new Error('存档文件过大或格式不正确。');
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('无法读取这个文件，请选择之前导出的 JSON 存档。'); }
  return validateSave(parsed);
}

export const HERO_QUOTES = Object.freeze({
  bone: Object.freeze({
    role: '星盘守夜人 · 第拾号骨冠骑士',
    motto: '“王冠歪一点没关系，只要骨头还硬着，今晚就没有一颗流星会掉进黑暗里！”',
    dawnLine: '骨冠萌主扶正了发亮的金色小皇冠：天亮啦，九喵，我们把整片星盘都守住了！',
    retryLine: '骨冠萌主拍了拍披风上的星尘：散架只是中场休息，下一局一定敲翻那座炸弹骨王！',
  }),
  witch: Object.freeze({
    role: '星云司辰 · 极光魔导学徒',
    motto: '“魔导书第柒页写着：当孤星害怕黑夜时，就替它连成一整条银河吧。”',
    dawnLine: '星芒小巫合上悬浮的星光魔导书：晨星已经升起，今夜收集的星火足够照亮归途了。',
    retryLine: '星芒小巫轻轻转动法杖上的月牙：星轨只差半圈就对齐了，再试一次吧。',
  }),
  rogue: Object.freeze({
    role: '彗尾信使 · 黎明邮局星际快件员',
    motto: '“只要跑得比引信火花更快，就没有送不到的破晓加急信！”',
    dawnLine: '夜影萌兔抖了抖飞翼脚环上的晨露：准点抵达破晓！这封星海来信一秒都没晚点。',
    retryLine: '夜影萌兔系紧了脚踝上的疾风羽翼：刚刚只是热身冲刺，下一趟直接穿云破雾！',
  }),
});

export const STAR_CHRONICLES = Object.freeze([
  Object.freeze({
    id: 'first_awakening',
    chapter: '纪事 · 壹',
    title: '永夜星盘与未寄出的梦',
    unlockHint: '初始解锁',
    check: () => true,
    body: '每当《黎明邮局》的夜班邮差合上眼皮，那些没来得及在天亮前投递的勇敢念头，就会升上高空化作无边无际的永夜星盘。小骨与伙伴们守在这里，不让焦躁的嘀嗒炸弹惊扰任何一封正在赶路的信。',
  }),
  Object.freeze({
    id: 'meteor_whisper',
    chapter: '纪事 · 贰',
    title: '九喵星航员的巡航日志',
    unlockHint: '完成 1 次星海出击',
    check: (s) => (s?.stats?.runs || 0) >= 1,
    body: '戴着虹彩宇航头盔的九喵原本是苔灯站台值夜班的小橘白猫。自从背上双喷口小星盘，它就负责在流星礼匣坠落时第一时间摇铃提醒，替每一次闪避鼓掌。',
  }),
  Object.freeze({
    id: 'shrine_resonance',
    chapter: '纪事 · 叁',
    title: '三座星界圣坛的回音',
    unlockHint: '累计击败 100 名敌人或单局升至 Lv.6',
    check: (s) => (s?.stats?.kills || 0) >= 100 || (s?.stats?.maxLevel || 0) >= 6,
    body: '漂浮在深空里的星怒、星泉与聚星圣坛，其实是旧日观星师留下的共鸣灯座。当方尖碑与水晶尖塔亮起同心波纹时，连远方的脉冲星灯塔都会替旅人校准航向。',
  }),
  Object.freeze({
    id: 'overlord_crown',
    chapter: '纪事 · 肆',
    title: '炸弹骨王的停摆怀表',
    unlockHint: '累计击败 1 名星海首领',
    check: (s) => (s?.stats?.bosses || 0) >= 1,
    body: '盘踞星盘深处的炸弹骨王并非天生暴躁——它的王冠里卡着一枚不肯走到天亮的旧发条。每次击败它，散落的金色骨片都会化作骨骼工坊里温暖而坚定的底气。',
  }),
  Object.freeze({
    id: 'trinity_pact',
    chapter: '纪事 · 伍',
    title: '骨冠、星巫与夜兔的三重星约',
    unlockHint: '唤醒至少 2 位星海同伴',
    check: (s) => (s?.unlockedCharacters?.length || 0) >= 2,
    body: '骨冠萌主守住阵脚，星芒小巫点亮星轨，夜影萌兔掠过彗尾。三位性格迥异的小家伙在猎户旋臂下击掌约定：不管黑夜派出多少波风暴，总有人替黎明把门留着。',
  }),
  Object.freeze({
    id: 'dawn_post_horizon',
    chapter: '纪事 · 陆',
    title: '破晓地平线 · 给明天的回信',
    unlockHint: '坚持满 3 分钟或达成 1 次破晓通关',
    check: (s) => (s?.stats?.wins || 0) >= 1 || (s?.stats?.bestTime || 0) >= 180,
    body: '当第五分钟的第一缕晨光穿透沃尔夫-拉叶星云泡，星盘尽头会隐约传来黎明邮局铜顶的白鸽振翅声。原来你在星海里多撑住的每一秒，都化作了阿拾与拾光脚下稳稳发亮的星桥。',
  }),
]);

export const CHRONICLE_EPILOGUE_SEALS = Object.freeze({
  first_awakening: '纪事回响：永夜星盘从不吞没微光，它只是把每一封未寄出的心愿托举到更高的天穹。',
  meteor_whisper: '纪事回响：九喵头盔里折射的每一道虹彩，都是苔灯站台写给深空航路的平安附言。',
  shrine_resonance: '纪事回响：当三座星界圣坛同频轻鸣，失散在旋臂暗流里的勇气便有了重逢的坐标。',
  overlord_crown: '纪事回响：停摆的旧怀表终会在黎明前松开齿轮，把紧绷的长夜归还给温柔的晨风。',
  trinity_pact: '纪事回响：王冠守望、星轨引路、疾风送信——三重星约亮起之处，黑夜便不再漫长。',
  dawn_post_horizon: '纪事回响：星海尽头与黎明邮局原是同一扇门的两面，推开门就是你亲手迎来的明天。',
});

export const CHRONICLE_POSTBOX_LETTERS = Object.freeze({
  first_awakening: '邮局附信 · 拾光：「阿拾在苔灯站台替你点亮了一盏热茶灯，只要星盘上的金星还在闪烁，我们就一直能收到你的平安讯号。」',
  meteor_whisper: '邮局附信 · 苔球猫与九喵：「喵呜！九喵把你在流星礼匣里拆出的彩带寄回花房啦，连破晓之花的花瓣都沾上了星云糖霜。」',
  shrine_resonance: '邮局附信 · 剧团借月人：「星界圣坛升起光柱的时候，露天剧场的借月铜镜也映出了同一道极光——原来你就是今夜最耀眼的领衔主角。」',
  overlord_crown: '邮局附信 · 钟表匠归先生：「你击碎骨王冠冕震落的那枚旧齿轮，正好补齐了钟楼停摆怀表的最后一拍，长夜终于开始向清晨走动了。」',
  trinity_pact: '邮局附信 · 蓝页馆长：「我在鲸落书库新添了一卷《三重星约录》，把小骨、星巫与夜兔并肩守夜的足迹装订在最明亮的星图页。」',
  dawn_post_horizon: '邮局附信 · 小满：「黎明邮局的铜顶白鸽已经衔起那枚手绘太阳邮票，等你跨过破晓地平线，我们就把明天的第一封信交到你手心。」',
});

/** getUnlockedChronicles：根据查询条件与状态安全解析并返回目标数据。 */
export function getUnlockedChronicles(save) {
  return STAR_CHRONICLES.map(entry => ({
    id: entry.id,
    chapter: entry.chapter,
    title: entry.title,
    unlockHint: entry.unlockHint,
    unlocked: Boolean(entry.check(save)),
    body: entry.body,
    seal: CHRONICLE_EPILOGUE_SEALS[entry.id] || '',
    postscript: CHRONICLE_POSTBOX_LETTERS[entry.id] || '',
  }));
}

export const WAVE_TITLES = Object.freeze([
  '星盘初醒',
  '碎石星带躁动',
  '猎户旋臂起风',
  '脉冲灯塔低鸣',
  '彗尾流火漫天',
  '星渊暗潮涌动',
  '超新星余烬翻涌',
  '双星引力交叠',
  '永夜风暴合围',
  '破晓前最深黑夜',
]);

/** getWaveAnnouncement：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaveAnnouncement(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  const subtitle = WAVE_TITLES[Math.min(w - 1, WAVE_TITLES.length - 1)] || '无尽深空回响';
  return `第 ${w} 波 · ${subtitle}`;
}

export const SYNERGY_LORE = Object.freeze({
  'soul-ring': '星海铭文：“把孤单转成星环，靠近黑夜的人就不会被黑夜吞没。”',
  thunder: '星海铭文：“脉冲星每一次闪烁，都是守夜人替黎明敲响的节拍。”',
  'bone-storm': '星海铭文：“哪怕只剩一把旧骨棒，只要肯迎风挥出，也能吹散漫天阴霾。”',
  'frost-nova': '星海铭文：“把最冷的寒夜凝成冰晶花瓣，绽放时便是照亮星渊的超新星。”',
});

export const ENEMY_LORE = Object.freeze({
  ghost: '星渊生态：原本是迷失在陨石带的旧信封守卫，听见星火声就会好奇地成群咔哒追来。',
  bat: '星渊生态：由夜间焦躁的倒计时凝成的插翅小圆弹，引信冒火花只是因为它太着急赶路。',
  slime: '星渊生态：漂流在彗尾尘埃里的警示浮标水雷，一受惊吓就会原地蹦跳亮起红黄尖刺。',
  mage: '星渊生态：自封为星盘烟花师的尖帽骨巫，总爱把点燃的圆炸弹当成礼花往外抛。',
  charger: '星渊生态：装满暴脾气星尘的红黄火药桶战车，冲锋前脚下必定先亮起一圈红光打招呼。',
  boss: '三阶王座档案：第一阶段「提灯守墓人」摇晃墓园灯笼巡视，第二阶段「腐败骑士」挥动双刃月戟冲阵，第三阶段「永夜骨王」展开蚀日双翼——击碎它冠冕上的旧发条即可迎来破晓。',
});

export const UPGRADE_WHISPERS = Object.freeze({
  damage: '星火淬炼骨锋，让每一击都更有分量。',
  haste: '把发条拧紧半圈，星光比黑夜更快出手。',
  speed: '踩着彗尾滑行，风追不上轻盈的脚步。',
  vitality: '多添一截暖骨，长夜再冷也站得稳。',
  regen: '星露悄然渗进骨缝，呼吸间慢慢回暖。',
  magnet: '向深空张开引力怀抱，散落的金星都会归来。',
  multishot: '一念化作群星齐发，替前方铺开扇形光路。',
  pierce: '锋芒穿透重重迷雾，直抵后排隐患。',
  crit: '在星轨交汇的一瞬，敲出最耀眼的火花。',
  orbit: '唤醒忠诚的小星灵，在身畔织起旋转防线。',
  lightning: '借脉冲星的电弧，在怪群间跳跃传讯。',
  blast: '让退场的黑影化作礼花，替你震退四周追兵。',
  freeze: '吹一缕极夜寒风，让躁动的引信放慢脚步。',
  vampirism: '从击碎的暗影里拾回微光，以战养骨。',
  shield: '凝结薄如蝉翼的星辉穹顶，替你挡下致命一击。',
  luck: '被流星眷顾的旅人，总能遇见更丰盛的馈赠。',
  range: '把星光投向更远的暗处，未雨绸缪。',
  size: '灌注满溢的星尘，化作浩荡飞驰的巨型光弹。',
});

/** getUpgradeSynergyHint：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeSynergyHint(upgradeId, currentUpgrades = {}) {
  for (const syn of SYNERGIES) {
    if (!Object.prototype.hasOwnProperty.call(syn.requirements, upgradeId)) continue;
    const allMetAlready = Object.entries(syn.requirements).every(([reqId, reqLv]) => (currentUpgrades[reqId] || 0) >= reqLv);
    if (allMetAlready) continue;
    const nextLevels = { ...currentUpgrades, [upgradeId]: (currentUpgrades[upgradeId] || 0) + 1 };
    const readyOnPick = Object.entries(syn.requirements).every(([reqId, reqLv]) => (nextLevels[reqId] || 0) >= reqLv);
    if (readyOnPick) {
      return { ready: true, text: `⚡ 选此项立即觉醒「${syn.name}」！` };
    }
    const partnerEntry = Object.entries(syn.requirements).find(([reqId]) => reqId !== upgradeId);
    const partnerName = partnerEntry ? UPGRADES.find(u => u.id === partnerEntry[0])?.name : '';
    return {
      ready: false,
      text: partnerName ? `✦ 可与「${partnerName}」共鸣进化「${syn.name}」` : `✦ 神装「${syn.name}」核心组件`,
    };
  }
  return null;
}

export const META_LORE = Object.freeze({
  damage: '工坊匠语：用陨星余温反复锻打骨纹，出击自带三分破夜锐气。',
  vitality: '工坊匠语：取千年星珊瑚镶入胸骨，风浪再急也能稳稳站住。',
  haste: '工坊匠语：给每处关节滴入流光星油，抬手间快如流星掠影。',
  magnet: '工坊匠语：将微缩脉冲核嵌进掌心，散落四方的星火皆向你靠拢。',
  luck: '工坊匠语：挂上九喵亲手系好的祈愿金铃，转角常遇流星馈赠。',
});

export const DAILY_STAR_ALMANAC = Object.freeze([
  Object.freeze({ omen: '猎户顺风 · 宜轻装绕星', constellation: '值守星官：猎户座', motto: '星盘东南微风渐起，借冲刺拉出弧线，金星自会连成坦途。' }),
  Object.freeze({ omen: '天鹅流萤 · 宜聚火破阵', constellation: '值守星官：天鹅座', motto: '双星引力今日交汇，早早点亮环绕与穿透，怪潮再密亦有归路。' }),
  Object.freeze({ omen: '昴宿清辉 · 宜寻访圣坛', constellation: '值守星官：仙后座', motto: '蓝宝石星雾澄澈如镜，留意降临的星界圣坛，十秒狂飙可定乾坤。' }),
  Object.freeze({ omen: '琴座弦鸣 · 宜电弧连星', constellation: '值守星官：天琴座', motto: '脉冲灯塔节拍清亮，连锁闪电与攻速今日尤为合拍。' }),
  Object.freeze({ omen: '北冕凝霜 · 宜寒星止步', constellation: '值守星官：北冕座', motto: '极夜寒流掠过外环，给飞弹染上霜色，躁动的火药桶便追不上你。' }),
  Object.freeze({ omen: '船帆远影 · 宜稳扎待晓', constellation: '值守星官：南十字座', motto: '长夜虽深但星桥稳固，收好每一枚甜心与礼匣，第五分钟必见晨光。' }),
  Object.freeze({ omen: '双子映月 · 宜重拳开路', constellation: '值守星官：双子座', motto: '流星群今日格外活跃，多重飞弹配会心火花，可一举敲开重围。' }),
]);

/** getDailyAlmanac：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyAlmanac(dailyKey = getDailyKey()) {
  const seed = getDailySeed(new Date(`${validDailyKey(dailyKey) ? dailyKey : getDailyKey()}T00:00:00.000Z`));
  const entry = DAILY_STAR_ALMANAC[Math.abs(seed) % DAILY_STAR_ALMANAC.length];
  return {
    dailyKey: validDailyKey(dailyKey) ? dailyKey : getDailyKey(),
    omen: entry.omen,
    constellation: entry.constellation,
    motto: entry.motto,
  };
}

export const ACHIEVEMENT_EPIGRAPHS = Object.freeze({
  first_run: '星盘铭记：勇敢迈出第一步的人，连散落的骨片都会替他鼓掌。',
  kill100: '星盘铭记：扫净百颗躁动火星，今夜的流星邮路终于畅通无阻。',
  kill1000: '星盘铭记：千重暗潮皆成往事，你的名字已写进猎户旋臂的守夜歌谣。',
  boss1: '星盘铭记：再庞大的停摆王冠，也挡不住一颗执意走向黎明的心。',
  level10: '星盘铭记：十重星光淬骨成章，连深空脉冲星都在与你同频呼吸。',
  survive180: '星盘铭记：三分钟的漫长黑夜已经熬过大半，天边隐约浮现晨星。',
  win: '星盘铭记：第一缕破晓金光穿过星海，黎明邮局的白鸽正为你振翅庆贺！',
  allheroes: '星盘铭记：骨冠、星巫与夜兔终于重逢，往后的长夜再也不必独自守望。',
});

/** buildRunStorySummary：创建并初始化模块实例或结构化数据对象。 */
export function buildRunStorySummary(result = {}, characterId = 'bone') {
  const hero = CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  const sec = Math.max(0, Math.floor(Number(result.time) || 0));
  const wave = 1 + Math.floor(sec / 30);
  const bosses = Math.max(0, Math.floor(Number(result.bosses) || 0));
  const lvl = Math.max(1, Math.floor(Number(result.level) || 1));
  const lead = getWaveAnnouncement(wave);
  const evoNames = Array.isArray(result.evolutions)
    ? result.evolutions.map(id => EVOLUTION_EPIGRAPHS[id]?.name).filter(Boolean)
    : [];
  const evoClause = evoNames.length > 0 ? `，觉醒「${evoNames.join(' · ')}」超武共鸣` : '';
  if (result.won) {
    return `星海战记：${hero.name}一路闯至「${lead}」，升至 Lv.${lvl}${bosses > 0 ? ` 并击退 ${bosses} 尊星渊首领` : ''}${evoClause}，成功将整座永夜星盘护送至破晓晨光。`;
  }
  if (sec < 15) {
    return `星海战记：${hero.name}刚踏入「${lead}」试探风向。站稳脚跟坚持满 15 秒，九喵就能替你把散落的骨片带回工坊。`;
  }
  return `星海战记：${hero.name}今夜抵达「${lead}」（Lv.${lvl}）${bosses > 0 ? `，途中正面击溃 ${bosses} 尊首领` : ''}${evoClause}。带回的星火与骨片，已化作下一局迎向黎明的底气。`;
}

export const HERO_AFFINITIES = Object.freeze({
  bone: Object.freeze({
    synergyId: 'storm',
    synergyName: '白骨风暴',
    badge: '本命共鸣 · 白骨风暴（骨片伤害 Lv.5 + 多重投射 Lv.3）',
  }),
  witch: Object.freeze({
    synergyId: 'supernova',
    synergyName: '极寒星爆',
    badge: '本命共鸣 · 极寒星爆（寒霜脉冲 Lv.4 + 骨爆回响 Lv.4）',
  }),
  rogue: Object.freeze({
    synergyId: 'eclipse',
    synergyName: '月蚀星轮',
    badge: '本命共鸣 · 月蚀星轮（环身骨轮 Lv.4 + 轻盈步伐 Lv.3）',
  }),
});

/** getArenaPauseWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getArenaPauseWhisper(hud = null, characterId = 'bone') {
  const hero = CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  if (hud?.boss?.name) {
    return `九喵正替${hero.name}盯紧「${hud.boss.name}」的蓄力红圈——深呼吸，留好空格冲刺再战！`;
  }
  const wave = Math.max(1, Math.floor(Number(hud?.wave) || 1));
  const lvl = Math.max(1, Math.floor(Number(hud?.level) || 1));
  if ((hud?.frenzyTimer || 0) > 0.05) {
    return `第 ${wave} 波 · Lv.${lvl} —— 星怒圣坛正为${hero.name}注入日冕火力，重返星海即可尽情横扫暗潮！`;
  }
  if ((hud?.combo || 0) >= 10) {
    return `第 ${wave} 波 · Lv.${lvl} —— ${hero.name}已打出 ${hud.combo} 连斩高光节奏，九喵正摇着尾巴为你助威！`;
  }
  return `第 ${wave} 波 · Lv.${lvl} —— 九喵宇航星宠正悬浮在${hero.name}肩头守望星盘，喘口气再冲向黎明。`;
}

export const ASTRAL_WONDERS_LORE = Object.freeze([
  Object.freeze({
    id: 'frenzy',
    name: '星怒圣坛',
    symbol: '⚡',
    effect: '攻速与移速飙升 · 环身日冕耀斑',
    lore: '封存着超新星余烬的古老星盘座，驻足点亮后可引动日冕级狂飙火力。',
  }),
  Object.freeze({
    id: 'radiance',
    name: '辉光圣坛',
    symbol: '♥',
    effect: '恢复生命与护盾 · 绽放治愈星环',
    lore: '黎明邮局留在深空驿道上的暖灯座，替疲惫的守夜人抚平裂痕。',
  }),
  Object.freeze({
    id: 'wealth',
    name: '星财圣坛',
    symbol: '✦',
    effect: '磁吸全场金星 · 额外骨片馈赠',
    lore: '九喵船长最偏爱的聚星罗盘，能把四散漂流的星尘尽数拢回掌心。',
  }),
  Object.freeze({
    id: 'meteor_pod',
    name: '流星奇遇礼匣',
    symbol: '🎁',
    effect: '击破掉落稀有金星、爱心与连斩助力',
    lore: '顺着英仙座流星雨坠入战场的丝带礼匣，里面总藏着雪中送炭的惊喜。',
  }),
]);

export const BOSS_STAGE_LORE = Object.freeze([
  Object.freeze({ stage: 1, name: '提灯守墓人', timeLabel: '01:30 降临', note: '提着生锈炸弹铁笼巡视星渊边缘，蓄力甩灯前脚下会亮起警示红环。' }),
  Object.freeze({ stage: 2, name: '腐败骑士', timeLabel: '03:00 降临', note: '披挂双月战戟与暗红圆盾的重甲旧卫，擅长压迫走位与连发火药弹。' }),
  Object.freeze({ stage: 3, name: '永夜骨王', timeLabel: '05:00 决战', note: '头顶蚀日双镰星环与五芒晶冠的终局领主，击败它即可迎接破晓晨光！' }),
]);

/** getStarMewCompanionNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewCompanionNote(result = {}, mode = 'standard') {
  if (mode === 'daily') {
    return '每日试炼固定同一起跑线——凭真本事刷新今日星榜吧！';
  }
  const kills = Math.max(0, Math.floor(Number(result.kills) || 0));
  if (result.won) {
    return `九喵战报：喵呜！推进器满载凯旋，本局共协同清扫 ${kills} 个危险目标，黎明邮路全线畅通！`;
  }
  if (kills >= 60) {
    return `九喵战报：九喵的小星炮都打热啦（协同击退 ${kills} 敌），去工坊升一级强化，下一局准能破晓！`;
  }
  return '九喵战报：九喵已经替你把散落的金星与骨片收进宇航袋，随时准备再次升空！';
}

export const MODE_STAR_PROLOGUES = Object.freeze({
  standard: '星图序章：守过五分钟长夜并击碎停摆王冠，黎明邮局的第一班白鸽就会飞越星盘。',
  endless: '星图序章：深入猎户旋臂更远处的未知星渊，看看小骨与九喵能把篝火守到第几重天光。',
  daily: '星图序章：全宇宙冒险者共享同一张今日星图，在公平起点下刻下今日最亮的一笔。',
});

export const EVOLUTION_EPIGRAPHS = Object.freeze({
  orbit: Object.freeze({ name: '月蚀星轮', epigraph: '超武铭文：六枚新月骨轮与风翼共鸣成黄金星环，任何靠近的暗潮都将被温柔切开。' }),
  lightning: Object.freeze({ name: '雷霆永动', epigraph: '超武铭文：深空脉冲化作永不停歇的跳跃电弧，替守夜人照亮整片猎户旋臂。' }),
  bone: Object.freeze({ name: '白骨风暴', epigraph: '超武铭文：漫天旋舞的流金骨镰卷起破晓星风，在永夜深处辟出通往黎明的航道。' }),
  frost: Object.freeze({ name: '极寒星爆', epigraph: '超武铭文：绝对零度的六棱冰晶在敌阵中央绽放超新星，让喧嚣火药瞬间凝成静谧霜花。' }),
});

/** getWorkshopMasteryWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopMasteryWhisper(meta = {}) {
  const total = META_UPGRADES.reduce((sum, item) => sum + Math.max(0, Math.min(item.max, Math.floor(Number(meta?.[item.id]) || 0))), 0);
  const maxTotal = META_UPGRADES.reduce((sum, item) => sum + item.max, 0);
  if (total >= maxTotal) {
    return `匠艺阶位：破晓宗师（${total}/${maxTotal}） · 工坊星炉已臻圆满，小骨与伙伴正以全盛星辉迎战永夜！`;
  }
  if (total >= 15) {
    return `匠艺阶位：星海大匠（${total}/${maxTotal}） · 淬骨炉火纯青，圣坛与超武共鸣愈发得心应手。`;
  }
  if (total >= 6) {
    return `匠艺阶位：守夜巧匠（${total}/${maxTotal}） · 散落的骨片已化作坚实星甲，离五分钟黎明越来越近。`;
  }
  if (total >= 1) {
    return `匠艺阶位：初燃星炉（${total}/${maxTotal}） · 第一缕星火已注入骨纹，每次远征都会留下新的底气。`;
  }
  return `匠艺阶位：待燃星炉（0/${maxTotal}） · 收集星渊骨片点亮工坊，永久强化将跨越每一场长夜。`;
}

export const HERO_STAR_VOWS = Object.freeze({
  bone: '守夜誓言：哪怕王冠在风雪里蒙尘，小骨也要替每一位迷路旅人守住通往黎明的星桥。',
  witch: '守夜誓言：星盘上的每一颗寒霜脉冲，都是骨巫为漫长黑夜谱写的安眠摇篮曲。',
  rogue: '守夜誓言：只要夜骨的兔耳还能听见风声，就没有一封破晓加急信会被暗潮拦下。',
});

/** getHeroStarVow：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroStarVow(heroId = 'bone') {
  return HERO_STAR_VOWS[heroId] || HERO_STAR_VOWS.bone;
}

export const ENEMY_COUNTER_TACTICS = Object.freeze({
  ghost: '破阵要诀：成群聚拢时最适合触发骨爆回响与环身骨轮，顺着弧线绕圈即可成片收割金星。',
  bat: '破阵要诀：飞翼引信速度极快但韧性偏脆，优先提升攻速或连锁闪电即可在近身前引爆。',
  slime: '破阵要诀：水雷外壳厚重却移速缓慢，利用寒霜脉冲控场拉扯，切忌扎进密集雷区。',
  mage: '破阵要诀：投弹前头顶火药球会明显蓄力膨胀，横向冲刺即可轻松避开落点红圈。',
  charger: '破阵要诀：车头亮起蓄力震颤红环时正处于直线锁定，垂直侧滑一步便能让它扑空。',
  boss: '破阵要诀：紧盯脚下蓄力警示光环并抢占星海圣坛狂飙增益，保留冲刺无敌帧穿出弹幕封锁。',
});

/** getEnemyCounterTactic：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyCounterTactic(enemyId) {
  if (!enemyId) return '';
  return ENEMY_COUNTER_TACTICS[enemyId] || '';
}

export const UPGRADE_MASTERY_SEALS = Object.freeze({
  damage: '圆满铭刻：五重淬骨锋芒毕露，每一发白骨飞弹都带着破晓裂石之力。',
  haste: '圆满铭刻：疾风连发毫无间隙，漫天星弹如骤雨般倾泻而出。',
  speed: '圆满铭刻：流星疾步踏空而行，任何暗潮合围都追不上你的残影。',
  vitality: '圆满铭刻：五重星甲护住心火，再汹涌的永夜波次也能稳稳站住。',
  regen: '圆满铭刻：生生不息的春芽灵气顺着骨纹流转，持久拉锯愈战愈勇。',
  magnet: '圆满铭刻：广域星磁横扫全场，散落远方的金星与骨片尽数归怀。',
  multishot: '圆满铭刻：三连齐射铺满扇面，每一次抬手都是成片清场的星幕。',
  pierce: '圆满铭刻：锋锐骨矢贯穿首尾，层层叠叠的骷髅阵线形同虚设。',
  crit: '圆满铭刻：星芒会心字字珠玑，暴击金光足以瞬间瓦解重甲强敌。',
  orbit: '圆满铭刻：四枚护身星轮圆满成阵，贴身禁区已化作密不透风的光环。',
  lightning: '圆满铭刻：四重天雷连环跃迁，电弧所至之处火药怪潮尽数瓦解。',
  blast: '圆满铭刻：连锁星爆层层接力，倒下的每一只怪物都会点燃整片雷区。',
  freeze: '圆满铭刻：彻骨寒霜凝滞全场，躁动的冲锋大军只能在冰雾中寸步难行。',
  vampirism: '圆满铭刻：以战养骨炉火长明，密集怪潮反而成了源源不断的续航甘泉。',
  shield: '圆满铭刻：极速重聚的星辰护盾周而复始，替你稳稳挡下致命冷箭。',
  luck: '圆满铭刻：吉星高照福泽满盈，升级节奏与奇遇掉落全面迈入巅峰。',
  range: '圆满铭刻：超远射程横跨半座星盘，危险尚未靠近便已化作漫天金星。',
  size: '圆满铭刻：巨型星骨飞弹呼啸推进，宽阔弹道让沿途强敌无处可逃。',
});

/** getUpgradeMasterySeal：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeMasterySeal(upgradeId) {
  if (!upgradeId) return '';
  return UPGRADE_MASTERY_SEALS[upgradeId] || '';
}

export const RUN_RANK_TITLES = Object.freeze({
  dawn_commander: '破晓统帅',
  abyss_hunter: '星渊猎手',
  night_vanguard: '守夜先锋',
  star_voyager: '初航行者',
});

/** getRunRankTitle：根据查询条件与状态安全解析并返回目标数据。 */
export function getRunRankTitle(run = {}) {
  if (run?.won) return RUN_RANK_TITLES.dawn_commander;
  const sec = Number(run?.time) || 0;
  const kills = Number(run?.kills) || 0;
  if (sec >= 180 || kills >= 120) return RUN_RANK_TITLES.abyss_hunter;
  if (sec >= 60 || kills >= 35) return RUN_RANK_TITLES.night_vanguard;
  return RUN_RANK_TITLES.star_voyager;
}

export const ASTRAL_WONDER_VERSES = Object.freeze({
  frenzy: '圣坛祝词：愿超新星不灭的余温化作疾风，替守夜人劈开最浓重的暗潮。',
  radiance: '圣坛祝词：愿黎明驿道上的每一缕柔光，都能稳稳接住疲惫却未退半步的旅人。',
  wealth: '圣坛祝词：愿流散在猎户旋臂的每一粒金星，都循着心跳声回到你的行囊。',
  meteor_pod: '圣坛祝词：愿划过夜空的每一封流星来信，都在拆开丝带那刻带来恰逢其时的惊喜。',
});

/** getAstralWonderVerse：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderVerse(wonderId) {
  if (!wonderId) return '';
  return ASTRAL_WONDER_VERSES[wonderId] || '';
}

export const WAVE_OMEN_EPIGRAPHS = Object.freeze([
  '潮汐预兆：第一缕星风拂过盘面，迷途的小骷髅刚从陨石影子里探出头。',
  '潮汐预兆：碎石星带传来细碎碰撞声，插翅小圆弹正点亮焦躁的引信。',
  '潮汐预兆：猎户旋臂吹来微凉暗流，走位时留意留出回身拉扯的余地。',
  '潮汐预兆：远方脉冲灯塔闪过红芒，第一尊守夜首领正在星渊深处苏醒。',
  '潮汐预兆：彗尾流火横掠星盘，善用圣坛与超武共鸣把包围圈撕开缺口。',
  '潮汐预兆：星渊暗潮层层叠起，火药桶战车的蓄力红圈在夜色里格外醒目。',
  '潮汐预兆：超新星余烬翻涌升温，保持连斩节奏即可让金星如雨坠落。',
  '潮汐预兆：双星引力交叠牵引，环身星轮与寒霜星爆将成为最稳的护城河。',
  '潮汐预兆：永夜风暴四面合围，握紧冲刺无敌帧穿过最密集的弹幕缝隙。',
  '潮汐预兆：破晓前最深的一刻已经来临——再撑片刻，黎明邮局的白鸽便会振翅。',
]);

/** getWaveOmenEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaveOmenEpigraph(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  return WAVE_OMEN_EPIGRAPHS[Math.min(w - 1, WAVE_OMEN_EPIGRAPHS.length - 1)] || '';
}

export const MODE_TACTICAL_CADENCES = Object.freeze({
  standard: '巡航节拍：5 分钟十波渐进星潮，兼顾构筑成型与三阶首领决战。',
  endless: '巡航节拍：无尽深空不设终点，考验超武共鸣极限与冲刺容错。',
  daily: '巡航节拍：全球同种子的公平试炼，纯粹凭走位与升级抉择刷新高分。',
});

/** getModeTacticalCadence：根据查询条件与状态安全解析并返回目标数据。 */
export function getModeTacticalCadence(modeId) {
  if (!modeId) return '';
  return MODE_TACTICAL_CADENCES[modeId] || '';
}

export const DAWN_POST_DISPATCHES = Object.freeze({
  victory: '黎明电报：铜顶邮局已收到破晓信号，阿拾与拾光脚下的星桥今晨格外明亮！',
  boss_slayer: '黎明电报：首领冠冕里的旧发条已被你震松一格，整座站台的夜风都轻快了起来。',
  evolution_awakened: '黎明电报：深空超武共鸣的光谱已记入观星台，下一趟巡航定能走得更远。',
  steadfast: '黎明电报：你在星潮里稳住的每一秒，都化作了苔灯站台檐角不灭的暖光。',
  early_scout: '黎明电报：初探星盘的风向记录已归档，稍作休整后再随九喵出航吧。',
});

/** getDawnPostDispatch：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnPostDispatch(result = {}) {
  if (result?.won) return DAWN_POST_DISPATCHES.victory;
  if ((result?.bosses || 0) >= 1) return DAWN_POST_DISPATCHES.boss_slayer;
  if (Array.isArray(result?.evolutions) && result.evolutions.length > 0) return DAWN_POST_DISPATCHES.evolution_awakened;
  if ((result?.time || 0) >= 60 || (result?.kills || 0) >= 35) return DAWN_POST_DISPATCHES.steadfast;
  return DAWN_POST_DISPATCHES.early_scout;
}

export const TACTICAL_RELIC_INSCRIPTIONS = Object.freeze({
  revive_ankh: '圣物铭文：刻有破晓翼徽的鎏金魂章，绝境中替守夜人重燃满格星火。',
  star_magnet: '圣物铭文：九喵调校的超维引力线圈，轻按即把漫天金星拢入怀中。',
  cosmic_nova: '圣物铭文：浓缩一缕超新星余晖的玻璃星弹，绽放时令漫天暗潮瞬间寂静。',
  aegis_tonic: '圣物铭文：调入黎明甘露的翡翠护盾饮，饮下即张开两瓣晶莹星盾。',
});

/** getTacticalRelicInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalRelicInscription(itemId) {
  if (!itemId) return '';
  return TACTICAL_RELIC_INSCRIPTIONS[itemId] || '';
}

export const CAREER_STARFARER_RANKS = Object.freeze([
  Object.freeze({
    id: 'dawn_grandmaster',
    title: '永夜破晓宗师',
    epitaph: '星航勋阶：数度穿越最深黑夜迎来晨光，整座星盘都传唱着你的守夜传说。',
  }),
  Object.freeze({
    id: 'abyss_warden',
    title: '星渊镇守使',
    epitaph: '星航勋阶：曾正面击退盘踞星渊的首领风暴，星轨灯塔为你长明。',
  }),
  Object.freeze({
    id: 'orion_navigator',
    title: '猎户巡航员',
    epitaph: '星航勋阶：已在碎石星带与彗尾流火间熟稔航向，渐入连斩佳境。',
  }),
  Object.freeze({
    id: 'stargazer_novice',
    title: '初醒观星徒',
    epitaph: '星航勋阶：刚踏上永夜星盘的新晋守夜人，每一颗金星都是新的起点。',
  }),
]);

/** getCareerStarfarerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCareerStarfarerRank(stats = {}) {
  const wins = Number(stats?.wins) || 0;
  const bosses = Number(stats?.bosses) || 0;
  const kills = Number(stats?.kills) || 0;
  const runs = Number(stats?.runs) || 0;
  if (wins >= 2 || (wins >= 1 && kills >= 500)) return CAREER_STARFARER_RANKS[0];
  if (wins >= 1 || bosses >= 2 || kills >= 250) return CAREER_STARFARER_RANKS[1];
  if (runs >= 2 || kills >= 50) return CAREER_STARFARER_RANKS[2];
  return CAREER_STARFARER_RANKS[3];
}

export const ENEMY_STAR_TROPHY_NOTES = Object.freeze({
  ghost: '星猎铭记：游荡小骷髅散落时总会吐出一缕暖黄星尘，像是把迷路的夜灯还给了星盘。',
  bat: '星猎铭记：双翼小炸弹引信熄灭的刹那，焦糖色火花会在太空里绽成一朵小小的烟花。',
  slime: '星猎铭记：重装星雷退散后会留下晶莹的引力涟漪，提醒守夜人保持轻盈的步伐。',
  mage: '星猎铭记：紫袍骨巫垂下星杖时，奥术弹幕便化作温顺的萤星重归银河。',
  charger: '星猎铭记：冲锋骨骑刹住脚步的瞬间，狂暴的彗尾也会安静地折成一道银弧。',
  boss: '星猎铭记：炸弹骨王卸下三重王冠后，整片深空都会亮起通往黎明邮局的航标。',
});

/** getEnemyStarTrophyNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyStarTrophyNote(enemyId, stats = {}) {
  if (!enemyId || !ENEMY_STAR_TROPHY_NOTES[enemyId]) return '';
  if (enemyId === 'boss') {
    return (Number(stats?.bosses) || 0) >= 1 ? ENEMY_STAR_TROPHY_NOTES.boss : '';
  }
  return (Number(stats?.kills) || 0) >= 25 ? ENEMY_STAR_TROPHY_NOTES[enemyId] : '';
}

export const META_MASTERY_SEALS = Object.freeze({
  damage: '满级铭刻：锋锐白骨已淬入破晓星辉，每一次投掷都带着切开永夜的锋芒。',
  vitality: '满级铭刻：胸膛里的守夜灯火稳如磐石，漫长星潮也无法轻易吹熄。',
  haste: '满级铭刻：指节与星轨节拍完全同频，弹幕如流星雨般连绵不绝。',
  magnet: '满级铭刻：温柔引力场环绕周身，散落深空的每一缕微光都会主动奔向你。',
  luck: '满级铭刻：四叶星草在披风上长明，幸运与奇迹总在转角处悄然降临。',
});

/** getMetaMasterySeal：根据查询条件与状态安全解析并返回目标数据。 */
export function getMetaMasterySeal(metaId, level = 0) {
  if (!metaId || !META_MASTERY_SEALS[metaId]) return '';
  const def = META_UPGRADES.find(m => m.id === metaId);
  if (!def || Number(level) < def.max) return '';
  return META_MASTERY_SEALS[metaId];
}

export const COMBO_STREAK_EPITHETS = Object.freeze([
  Object.freeze({ min: 50, title: '银河无双剑舞', note: '连斩星评：五十连斩如流星暴雨横扫深空，漫天骨潮未近身便化作璀璨星尘。' }),
  Object.freeze({ min: 30, title: '破晓星芒疾风', note: '连斩星评：三十连斩气势如虹，整座永夜星盘都随着你的步伐共振闪耀。' }),
  Object.freeze({ min: 15, title: '猎户巡天连星', note: '连斩星评：十五连斩精准利落，散落的星火已在身后串成明亮航迹。' }),
  Object.freeze({ min: 5, title: '初绽守夜锋芒', note: '连斩星评：连击节拍渐入佳境，轻盈走位正把黑夜一寸寸推开。' }),
]);

/** getComboStreakEpithet：根据查询条件与状态安全解析并返回目标数据。 */
export function getComboStreakEpithet(maxCombo = 0) {
  const c = Math.floor(Number(maxCombo) || 0);
  for (const tier of COMBO_STREAK_EPITHETS) {
    if (c >= tier.min) return tier;
  }
  return null;
}

export const SYNERGY_CONSTELLATION_EPIGRAPHS = Object.freeze({
  'soul-ring': '星盘共鸣：双子伴星轨 · 环身星灵与疾风步调合拍，筑起永不熄灭的护身光环。',
  thunder: '星盘共鸣：天鹰雷霆座 · 急促脉搏引动连环电弧，令漫天暗影在刹那间化为白昼。',
  'bone-storm': '星盘共鸣：猎户飞刃阵 · 满阶锋骨化作漫天旋风，替守夜人劈开最拥挤的星渊。',
  'frost-nova': '星盘共鸣：天鹅冰晶冕 · 霜寒与爆裂交织成连环冰新星，让汹涌怪潮凝成静谧冰花。',
});

/** getSynergyConstellationEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyConstellationEpigraph(synergyId) {
  if (!synergyId) return '';
  return SYNERGY_CONSTELLATION_EPIGRAPHS[synergyId] || '';
}

export const PANTHEON_ACHIEVEMENT_HALLS = Object.freeze([
  Object.freeze({ id: 'pantheon', title: '破晓万象圣殿', inscription: '成就殿堂：群星试炼全数镌入永恒碑廊，整座深空星盘都在传唱你的守夜传奇。' }),
  Object.freeze({ id: 'gallery', title: '群星铭刻长廊', inscription: '成就殿堂：多枚星海勋章已在穹顶连成星座，黎明邮局的钟声愈发清亮。' }),
  Object.freeze({ id: 'alcove', title: '微光陈列室', inscription: '成就殿堂：首枚破夜勋章已安放于天鹅绒展台，远航的星轨自此有了回响。' }),
  Object.freeze({ id: 'niche', title: '守夜启程龛', inscription: '成就殿堂：陈列龛中的星灯静候点亮，去深空星潮里赢取第一枚守夜勋章吧。' }),
]);

/** getPantheonAchievementHall：根据查询条件与状态安全解析并返回目标数据。 */
export function getPantheonAchievementHall(unlockedCount = 0, totalCount = ACHIEVEMENTS.length) {
  const unlocked = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || ACHIEVEMENTS.length || 1));
  if (unlocked >= total) return PANTHEON_ACHIEVEMENT_HALLS[0];
  if (unlocked >= Math.ceil(total * 0.5)) return PANTHEON_ACHIEVEMENT_HALLS[1];
  if (unlocked >= 1) return PANTHEON_ACHIEVEMENT_HALLS[2];
  return PANTHEON_ACHIEVEMENT_HALLS[3];
}

export const CHRONICLE_ARCHIVIST_RANKS = Object.freeze([
  Object.freeze({ id: 'grand', rank: '永夜司辰总史官', motto: '星史司辰：永夜星盘全卷秘史皆已校勘成册，深空与黎明邮局的往事圆满合一。' }),
  Object.freeze({ id: 'chronicler', rank: '群星编年执笔人', motto: '星史司辰：过半星海残卷已重见天日，失落的航道坐标正逐页拼合。' }),
  Object.freeze({ id: 'scribe', rank: '微光拾遗书记', motto: '星史司辰：首篇永夜纪事已录入星盘档案，尘封的星海回音开始苏醒。' }),
  Object.freeze({ id: 'apprentice', rank: '初航观星学徒', motto: '星史司辰：星史卷轴尚待展读，在深空星潮中突破里程碑即可解锁秘史。' }),
]);

/** getChronicleArchivistRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getChronicleArchivistRank(unlockedCount = 0, totalCount = 6) {
  const unlocked = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 6));
  if (unlocked >= total) return CHRONICLE_ARCHIVIST_RANKS[0];
  if (unlocked >= Math.ceil(total * 0.5)) return CHRONICLE_ARCHIVIST_RANKS[1];
  if (unlocked >= 1) return CHRONICLE_ARCHIVIST_RANKS[2];
  return CHRONICLE_ARCHIVIST_RANKS[3];
}

export const WORKSHOP_ARTIFICER_RANKS = Object.freeze([
  Object.freeze({ id: 'grandmaster', rank: '天工开物星海大匠宗', motto: '工坊勋阶：全部永久星炉天赋皆已淬炼圆满，每一枚骨片都化作了护佑远航的不灭星辉。' }),
  Object.freeze({ id: 'master', rank: '群星淬火秘银匠师', motto: '工坊勋阶：过半星炉铭文已被炉火唤醒，出发前的每一次锻打都让夜路更从容。' }),
  Object.freeze({ id: 'smith', rank: '微光锻骨司炉官', motto: '工坊勋阶：第一缕星炉火种已注入永久天赋，星海远航的底气自此生根。' }),
  Object.freeze({ id: 'apprentice', rank: '初入星炉见习匠徒', motto: '工坊勋阶：星海工坊的铁砧静候鸣响，带回骨片即可在此淬炼永久守护之力。' }),
]);

/** getWorkshopArtificerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopArtificerRank(meta = {}) {
  const totalMax = META_UPGRADES.reduce((sum, item) => sum + (Number(item.max) || 0), 0);
  const allocated = META_UPGRADES.reduce((sum, item) => {
    const lvl = Math.max(0, Math.min(Number(item.max) || 0, Math.floor(Number(meta?.[item.id]) || 0)));
    return sum + lvl;
  }, 0);
  if (totalMax > 0 && allocated >= totalMax) return WORKSHOP_ARTIFICER_RANKS[0];
  if (totalMax > 0 && allocated >= Math.ceil(totalMax * 0.5)) return WORKSHOP_ARTIFICER_RANKS[1];
  if (allocated >= 1) return WORKSHOP_ARTIFICER_RANKS[2];
  return WORKSHOP_ARTIFICER_RANKS[3];
}

export const BESTIARY_WARDEN_RANKS = Object.freeze([
  Object.freeze({ id: 'warden', rank: '破晓镇渊大狩魔官', motto: '猎魔勋阶：千军暗影与多阶骨王皆已在星盘伏首，深空航道的每一寸怪潮习性尽在掌握。' }),
  Object.freeze({ id: 'marshal', rank: '百战巡星猎魔统领', motto: '猎魔勋阶：强敌破绽与炸弹轨迹已熟稔于心，汹涌夜潮再难阻挡你的脚步。' }),
  Object.freeze({ id: 'watchman', rank: '识破暗影巡夜卫', motto: '猎魔勋阶：首份星渊敌影档案已完成勘验，巡夜人开始读懂黑夜的节奏。' }),
  Object.freeze({ id: 'scout', rank: '初窥怪潮见习哨兵', motto: '猎魔勋阶：怪物图鉴尚待实战批注，迎击深空怪潮即可累积猎魔心得。' }),
]);

/** getBestiaryWardenRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBestiaryWardenRank(stats = {}) {
  const kills = Math.max(0, Math.floor(Number(stats?.kills) || 0));
  const bosses = Math.max(0, Math.floor(Number(stats?.bosses) || 0));
  if (bosses >= 3 && kills >= 1000) return BESTIARY_WARDEN_RANKS[0];
  if (bosses >= 1 || kills >= 300) return BESTIARY_WARDEN_RANKS[1];
  if (kills >= 1) return BESTIARY_WARDEN_RANKS[2];
  return BESTIARY_WARDEN_RANKS[3];
}

export const DAILY_ASTROLOGER_RANKS = Object.freeze([
  Object.freeze({ id: 'chief', rank: '紫微司天首席观星官', motto: '星历司天：多日星盘试炼皆创高分佳绩，岁差流转与群星轨迹已尽收眼底。' }),
  Object.freeze({ id: 'master', rank: '璇玑测轨掌历师', motto: '星历司天：已在多轮每日固定星盘中校准航向，同一片星空下尽显真章。' }),
  Object.freeze({ id: 'observer', rank: '微光记星巡历人', motto: '星历司天：首份每日试炼星历已镌刻留档，明天的固定种子正等候再战。' }),
  Object.freeze({ id: 'novice', rank: '初登星台候日生', motto: '星历司天：每日试炼采用全员同一起跑线种子，随时可登台书写今日最高纪录。' }),
]);

/** getDailyAstrologerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyAstrologerRank(dailyBests = {}) {
  const entries = dailyBests && typeof dailyBests === 'object' ? Object.values(dailyBests) : [];
  const days = entries.length;
  const maxScore = entries.reduce((best, item) => Math.max(best, Number(item?.score) || 0), 0);
  if (days >= 5 || maxScore >= 5000) return DAILY_ASTROLOGER_RANKS[0];
  if (days >= 2 || maxScore >= 2000) return DAILY_ASTROLOGER_RANKS[1];
  if (days >= 1) return DAILY_ASTROLOGER_RANKS[2];
  return DAILY_ASTROLOGER_RANKS[3];
}

export const ENDLESS_VOYAGER_RANKS = Object.freeze([
  Object.freeze({ id: 'polar', rank: '破晓极昼永恒领航官', motto: '远航勋阶：单局深空续航突破十分钟极昼阈值，星潮风浪皆为你让开航道。' }),
  Object.freeze({ id: 'captain', rank: '深空巡天破浪舰长', motto: '远航勋阶：已稳稳跨越五分钟星海突围航程，无尽星渊正向你敞开大门。' }),
  Object.freeze({ id: 'navigator', rank: '越夜穿云远航手', motto: '远航勋阶：已在深空怪潮中站稳脚跟，每一次走位都在刷新远航航标。' }),
  Object.freeze({ id: 'cadet', rank: '初离港湾观潮生', motto: '远航勋阶：星盘航程刚刚启锚，在星海突围与无尽星潮中不断延长生存纪录吧。' }),
]);

/** getEndlessVoyagerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndlessVoyagerRank(bestTime = 0) {
  const sec = Math.max(0, Number(bestTime) || 0);
  if (sec >= 600) return ENDLESS_VOYAGER_RANKS[0];
  if (sec >= 300) return ENDLESS_VOYAGER_RANKS[1];
  if (sec >= 60) return ENDLESS_VOYAGER_RANKS[2];
  return ENDLESS_VOYAGER_RANKS[3];
}

export const HERO_FELLOWSHIP_RANKS = Object.freeze([
  Object.freeze({ id: 'trinity', rank: '三星齐聚破晓守夜团', motto: '星盟勋阶：小骨、星月女巫与夜影游侠全员集结，深空星盘的每一条航线皆可自由驰骋。' }),
  Object.freeze({ id: 'duo', rank: '双星并肩巡夜盟', motto: '星盟勋阶：两位守夜英雄已在星台轮值待命，第三颗守夜星辰正静候唤醒。' }),
  Object.freeze({ id: 'solo', rank: '孤星执炬启程者', motto: '星盟勋阶：首位守夜英雄已整装待发，收集骨片即可唤醒更多同行战友。' }),
  Object.freeze({ id: 'vigil', rank: '候星待醒守望生', motto: '星盟勋阶：星台静候守夜英雄集结，即刻踏入深空开启第一场突围吧。' }),
]);

/** getHeroFellowshipRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroFellowshipRank(unlockedCount = 1, totalCount = CHARACTERS.length) {
  const count = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || CHARACTERS.length || 3));
  if (count >= total) return HERO_FELLOWSHIP_RANKS[0];
  if (count >= 2) return HERO_FELLOWSHIP_RANKS[1];
  if (count >= 1) return HERO_FELLOWSHIP_RANKS[2];
  return HERO_FELLOWSHIP_RANKS[3];
}

export const BONE_TREASURY_RANKS = Object.freeze([
  Object.freeze({ id: 'sovereign', rank: '星渊万骨大司库', motto: '司库勋阶：深空骨片宝库充盈如银河星沙，足以随心锻造任何星舰秘武与守夜圣契。' }),
  Object.freeze({ id: 'chancellor', rank: '巡天丰饶掌库官', motto: '司库勋阶：星舰金库已积蓄可观骨片储备，工坊高阶强化正待逐一点亮。' }),
  Object.freeze({ id: 'steward', rank: '拾骨聚星司储员', motto: '司库勋阶：首批深空战利骨片已妥善入库，再闯几轮怪潮即可兑付新秘技。' }),
  Object.freeze({ id: 'gleaner', rank: '初攒微骨巡夜生', motto: '司库勋阶：骨片行囊刚刚开启，在星海突围与成就里程碑中即可丰盈库藏。' }),
]);

/** getBoneTreasuryRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBoneTreasuryRank(bones = 0) {
  const amount = Math.max(0, Math.floor(Number(bones) || 0));
  if (amount >= 1500) return BONE_TREASURY_RANKS[0];
  if (amount >= 500) return BONE_TREASURY_RANKS[1];
  if (amount >= 100) return BONE_TREASURY_RANKS[2];
  return BONE_TREASURY_RANKS[3];
}

export const ARSENAL_ASCENDANT_RANKS = Object.freeze([
  Object.freeze({ id: 'overlord', rank: '双曜超武大司械', motto: '司械勋阶：单局贯通多重超武共鸣与高阶星轨，深空武库已在你手中臻至化境。' }),
  Object.freeze({ id: 'awakened', rank: '超武觉醒掌械官', motto: '司械勋阶：成功唤醒超武星环或突破十级阈值，秘武共鸣正撕开永夜怪潮。' }),
  Object.freeze({ id: 'tuner', rank: '铸骨调律司械员', motto: '司械勋阶：已初步构建局内骨技组合，凑齐对应配方即可唤醒超武形态。' }),
  Object.freeze({ id: 'initiate', rank: '初佩骨刃见习生', motto: '司械勋阶：收集金星提升等级并搭配共鸣秘技，即可解锁四大超武终极形态。' }),
]);

/** getArsenalAscendantRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getArsenalAscendantRank(evolutionsCount = 0, runLevel = 1) {
  const evos = Math.max(0, Math.floor(Number(evolutionsCount) || 0));
  const lvl = Math.max(1, Math.floor(Number(runLevel) || 1));
  if (evos >= 2 || (evos >= 1 && lvl >= 15)) return ARSENAL_ASCENDANT_RANKS[0];
  if (evos >= 1 || lvl >= 10) return ARSENAL_ASCENDANT_RANKS[1];
  if (lvl >= 4) return ARSENAL_ASCENDANT_RANKS[2];
  return ARSENAL_ASCENDANT_RANKS[3];
}

export const SCORE_SOVEREIGN_RANKS = Object.freeze([
  Object.freeze({ id: 'apex', rank: '太微天榜大司勋', motto: '星榜勋阶：最高战绩突破一万五千分天榜极境，你的名字已镌刻在深空群星之巅。' }),
  Object.freeze({ id: 'radiant', rank: '璇玑耀榜掌勋官', motto: '星榜勋阶：最高得分稳居六千分高阶星列，连斩与超武节奏已炉火纯青。' }),
  Object.freeze({ id: 'rising', rank: '破夜登榜司录员', motto: '星榜勋阶：已在永夜星盘留下亮眼积分纪录，保持高连斩可令得分倍增。' }),
  Object.freeze({ id: 'challenger', rank: '初试锋芒候榜生', motto: '星榜勋阶：星榜高分纪录虚位以待，串联连斩与祭坛狂飙即可冲击更高星阶。' }),
]);

/** getScoreSovereignRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getScoreSovereignRank(bestScore = 0) {
  const score = Math.max(0, Math.floor(Number(bestScore) || 0));
  if (score >= 15000) return SCORE_SOVEREIGN_RANKS[0];
  if (score >= 6000) return SCORE_SOVEREIGN_RANKS[1];
  if (score >= 1500) return SCORE_SOVEREIGN_RANKS[2];
  return SCORE_SOVEREIGN_RANKS[3];
}

export const CENTENNIAL_STAR_PANTHEON_RANKS = Object.freeze([
  Object.freeze({ id: 'supreme', rank: '百版星渊万神大统帅', motto: '百版总冕：全英雄、全成就与工坊满阶秘技尽数登顶，你已是永夜星海不朽的破晓传奇！' }),
  Object.freeze({ id: 'marshal', rank: '百版巡天耀世星帅', motto: '百版总冕：星舰战力与荣誉殿堂已过半圆满，深空万神总冕正向你闪耀。' }),
  Object.freeze({ id: 'vanguard', rank: '百版破夜先锋星将', motto: '百版总冕：已在英雄集结、工坊锻造与成就征途中崭露锋芒，继续向深空进发吧。' }),
  Object.freeze({ id: 'novice', rank: '百版初航守夜新星', motto: '百版总冕：星渊万神殿的大门已然敞开，解锁英雄、强化工坊与达成成就即可晋升总冕。' }),
]);

/** getCentennialStarPantheonRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCentennialStarPantheonRank(save = {}) {
  const heroes = Array.isArray(save?.unlockedCharacters) ? save.unlockedCharacters.length : 0;
  const achs = Array.isArray(save?.achievements) ? save.achievements.length : 0;
  const metaMax = META_UPGRADES.reduce((sum, item) => sum + (Number(item.max) || 0), 0);
  const metaLvl = META_UPGRADES.reduce((sum, item) => sum + Math.max(0, Math.min(Number(item.max) || 0, Math.floor(Number(save?.meta?.[item.id]) || 0))), 0);
  const points = heroes + achs + metaLvl;
  if (heroes >= CHARACTERS.length && achs >= ACHIEVEMENTS.length && metaMax > 0 && metaLvl >= metaMax) return CENTENNIAL_STAR_PANTHEON_RANKS[0];
  if (points >= 18) return CENTENNIAL_STAR_PANTHEON_RANKS[1];
  if (points >= 5) return CENTENNIAL_STAR_PANTHEON_RANKS[2];
  return CENTENNIAL_STAR_PANTHEON_RANKS[3];
}

export const EXPEDITION_VANGUARD_RANKS = Object.freeze([
  Object.freeze({ id: 'commander', rank: '百战破晓远征统帅', motto: '远征勋阶：二十轮深空出征且成功迎来破晓，永夜星盘的每一道航标都铭记你的足迹。' }),
  Object.freeze({ id: 'veteran', rank: '星海突围老练先驱', motto: '远征勋阶：历经多轮怪潮淬炼或已突破黎明防线，深空航线愈发游刃有余。' }),
  Object.freeze({ id: 'ranger', rank: '再活一局巡夜队员', motto: '远征勋阶：已多次重返永夜星盘，每一局带回的骨片都在让下次出征更强。' }),
  Object.freeze({ id: 'rookie', rank: '初踏星盘守夜新锐', motto: '远征勋阶：深空远征刚刚拉响号角，每一次出航都会积累宝贵的实战历练。' }),
]);

/** getExpeditionVanguardRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getExpeditionVanguardRank(runs = 0, hasWon = false) {
  const count = Math.max(0, Math.floor(Number(runs) || 0));
  const won = Boolean(hasWon);
  if (count >= 20 && won) return EXPEDITION_VANGUARD_RANKS[0];
  if (count >= 8 || won) return EXPEDITION_VANGUARD_RANKS[1];
  if (count >= 2) return EXPEDITION_VANGUARD_RANKS[2];
  return EXPEDITION_VANGUARD_RANKS[3];
}

export const SLAYER_LEGEND_RANKS = Object.freeze([
  Object.freeze({ id: 'godslayer', rank: '星渊万军破阵神将', motto: '司讨勋阶：累计击溃两千五百名深空敌影，漫天怪潮在你的锋芒下如晨雾消散。' }),
  Object.freeze({ id: 'champion', rank: '巡天千斩荡魔统领', motto: '司讨勋阶：累计斩获突破八百大关，骨弹与雷霆所至皆成坦途。' }),
  Object.freeze({ id: 'striker', rank: '破夜百斩先锋卫', motto: '司讨勋阶：已在永夜星盘清扫逾百敌影，战技节奏正愈发凌厉。' }),
  Object.freeze({ id: 'recruit', rank: '初试骨锋清道生', motto: '司讨勋阶：讨伐计数刚刚开启，迎击一波波深空怪潮即可晋升司讨官阶。' }),
]);

/** getSlayerLegendRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSlayerLegendRank(totalKills = 0) {
  const kills = Math.max(0, Math.floor(Number(totalKills) || 0));
  if (kills >= 2500) return SLAYER_LEGEND_RANKS[0];
  if (kills >= 800) return SLAYER_LEGEND_RANKS[1];
  if (kills >= 150) return SLAYER_LEGEND_RANKS[2];
  return SLAYER_LEGEND_RANKS[3];
}

export const SYNERGY_SCHOLAR_RANKS = Object.freeze([
  Object.freeze({
    id: 'synergy-grandmaster',
    rank: '四象超武大宗师',
    motto: '共鸣勋阶：月蚀星轮、雷霆永动、碎骨弹幕与极寒星爆的星轨律令已融会贯通，举手投足皆可引动四象超武天象。',
  }),
  Object.freeze({
    id: 'synergy-conductor',
    rank: '星轨共鸣掌律官',
    motto: '共鸣勋阶：已亲手唤醒超武进化的璀璨回路，主副秘技在永夜星海中彼此呼应、化作破阵锋芒。',
  }),
  Object.freeze({
    id: 'synergy-adept',
    rank: '秘技调谐司律员',
    motto: '共鸣勋阶：已踏入星海战阵参悟秘技搭配，凑齐四象进化配方即可在升级瞬间觉醒超武形态。',
  }),
  Object.freeze({
    id: 'synergy-initiate',
    rank: '初窥共鸣见习生',
    motto: '共鸣勋阶：四道超武星图正静候点亮，在冒险中升级核心秘技与辅助词条即可触发华丽进化。',
  }),
]);

/** getSynergyScholarRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyScholarRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const hasSynergy = ach.includes('synergy');
  const hasWin = ach.includes('win');
  const runs = Math.max(0, Math.floor(Number(save?.stats?.runs) || 0));
  const metaTotal = Object.values(save?.meta || {}).reduce((sum, v) => sum + Math.max(0, Math.floor(Number(v) || 0)), 0);
  if (hasSynergy && (hasWin || runs >= 5 || metaTotal >= 12)) return SYNERGY_SCHOLAR_RANKS[0];
  if (hasSynergy || metaTotal >= 8) return SYNERGY_SCHOLAR_RANKS[1];
  if (runs >= 1 || metaTotal >= 1) return SYNERGY_SCHOLAR_RANKS[2];
  return SYNERGY_SCHOLAR_RANKS[3];
}

export const ASTRAL_WONDER_SEEKER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wonder-sovereign',
    rank: '巡天圣坛奇遇宗师',
    motto: '奇遇勋阶：狂热、圣辉与丰饶圣坛的浑天律动及流星奇遇礼匣尽归掌控，深空星象处处皆是你的赐福坐标。',
  }),
  Object.freeze({
    id: 'wonder-hierophant',
    rank: '星匣祝祷司仪官',
    motto: '奇遇勋阶：已多次在永夜星海中叩响星穹圣坛、拆封天降流星礼匣，善借天象奇遇逆转战局。',
  }),
  Object.freeze({
    id: 'wonder-wayfarer',
    rank: '寻星叩坛远航客',
    motto: '奇遇勋阶：已在星海征途中邂逅圣坛光环与流星礼匣，站入浑天仪法阵即可唤醒强力星辉祝祷。',
  }),
  Object.freeze({
    id: 'wonder-novice',
    rank: '初瞻星坛见习生',
    motto: '奇遇勋阶：星穹圣坛与流星奇遇礼匣正散落在深空航道，启程探索即可收获治愈、狂热与丰饶馈赠。',
  }),
]);

/** getAstralWonderSeekerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderSeekerRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const runs = Math.max(0, Math.floor(Number(save?.stats?.runs) || 0));
  const bestTime = Math.max(0, Number(save?.stats?.bestTime) || 0);
  if ((ach.includes('win') && runs >= 5) || bestTime >= 600 || runs >= 12) return ASTRAL_WONDER_SEEKER_RANKS[0];
  if (runs >= 4 || bestTime >= 240) return ASTRAL_WONDER_SEEKER_RANKS[1];
  if (runs >= 1 || bestTime >= 60) return ASTRAL_WONDER_SEEKER_RANKS[2];
  return ASTRAL_WONDER_SEEKER_RANKS[3];
}

export const TACTICAL_QUARTERMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'quartermaster-sovereign',
    rank: '星令皇家总军需官',
    motto: '军需勋阶：九喵皇家星令与战术遗物储备充盈，复活圣章、星灵蜜露与超导磁极随时护航深空远征。',
  }),
  Object.freeze({
    id: 'quartermaster-marshal',
    rank: '巡天战备掌印使',
    motto: '军需勋阶：战术补给仓已整备就绪，危急时刻善用快捷键即可瞬间重整护盾或吸附漫天星芒。',
  }),
  Object.freeze({
    id: 'quartermaster-steward',
    rank: '星港补给司务员',
    motto: '军需勋阶：已建立初具规模的星际战术补给，在冒险途中灵活调配道具可大幅提升容错。',
  }),
  Object.freeze({
    id: 'quartermaster-cadet',
    rank: '轻装待发新锐卫',
    motto: '军需勋阶：战术行囊轻装待发，可在星港商城补充复活章与蜜露，亦可凭纯熟走位直面永夜星潮。',
  }),
]);

/** getTacticalQuartermasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalQuartermasterRank({ items = {}, starPassActive = false, runs = 0 } = {}) {
  const totalItems = Object.values(items || {}).reduce((sum, v) => sum + Math.max(0, Math.floor(Number(v) || 0)), 0);
  const runCount = Math.max(0, Math.floor(Number(runs) || 0));
  if ((starPassActive && totalItems >= 3) || totalItems >= 8) return TACTICAL_QUARTERMASTER_RANKS[0];
  if (starPassActive || totalItems >= 4) return TACTICAL_QUARTERMASTER_RANKS[1];
  if (totalItems >= 1 || runCount >= 1) return TACTICAL_QUARTERMASTER_RANKS[2];
  return TACTICAL_QUARTERMASTER_RANKS[3];
}

export const NEMESIS_HUNTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'nemesis-marshall',
    rank: '三阶骨王破灭统帅',
    motto: '猎魔勋阶：已正面击溃永夜骨王并涤荡上千星渊魔物，提灯守墓人、腐败骑士与五大魔群皆难挡你的星锋。',
  }),
  Object.freeze({
    id: 'nemesis-slayer',
    rank: '永夜斩首狩魔官',
    motto: '猎魔勋阶：已深谙三阶段领主与五大怪物的蓄力破绽，在星渊围城中进退自如、精准斩首。',
  }),
  Object.freeze({
    id: 'nemesis-ranger',
    rank: '星渊巡猎突击卫',
    motto: '猎魔勋阶：已与骷髅法师、海胆水雷与硝基冲锋车正面交锋，熟悉红色预警圈即可从容反击。',
  }),
  Object.freeze({
    id: 'nemesis-scout',
    rank: '初探墓园见习猎手',
    motto: '猎魔勋阶：星渊六相魔物图鉴已展开，留意领主阶段切换与蓄力红圈即可稳步突破重围。',
  }),
]);

/** getNemesisHunterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getNemesisHunterRank(save = {}) {
  const ach = Array.isArray(save?.achievements) ? save.achievements : [];
  const hasWin = ach.includes('win');
  const kills = Math.max(0, Math.floor(Number(save?.stats?.kills) || 0));
  const bestTime = Math.max(0, Number(save?.stats?.bestTime) || 0);
  if (hasWin && kills >= 1000) return NEMESIS_HUNTER_RANKS[0];
  if (hasWin || bestTime >= 540 || kills >= 600) return NEMESIS_HUNTER_RANKS[1];
  if (kills >= 100 || bestTime >= 180) return NEMESIS_HUNTER_RANKS[2];
  return NEMESIS_HUNTER_RANKS[3];
}

export const FRENZY_STREAK_RANKS = Object.freeze([
  Object.freeze({
    id: 'frenzy-warlord',
    rank: '百连破军星怒战神',
    motto: '狂澜勋阶：烈阳星怒光环与狂暴连斩横扫星渊，疾风骤雨般的火力压制令整片夜空为之震颤。',
  }),
  Object.freeze({
    id: 'frenzy-vanguard',
    rank: '疾电连斩破阵统领',
    motto: '狂澜勋阶：连斩节拍行云流水，高燃光环金铃齐鸣，于万军丛中杀出璀璨星轨。',
  }),
  Object.freeze({
    id: 'frenzy-striker',
    rank: '锋芒连击突袭卫',
    motto: '狂澜勋阶：已打出连贯清场节奏，借助狂热圣坛与走位聚怪可进一步冲击更高连斩纪录。',
  }),
  Object.freeze({
    id: 'frenzy-spark',
    rank: '蓄势待发整备生',
    motto: '狂澜勋阶：稳扎稳打积蓄星芒火力，保持不间断击败满十连即可唤醒烈阳连斩金铃光环。',
  }),
]);

/** getFrenzyStreakRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getFrenzyStreakRank({ maxCombo = 0, kills = 0 } = {}) {
  const combo = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const totalKills = Math.max(0, Math.floor(Number(kills) || 0));
  if (combo >= 80 || totalKills >= 320) return FRENZY_STREAK_RANKS[0];
  if (combo >= 35 || totalKills >= 160) return FRENZY_STREAK_RANKS[1];
  if (combo >= 10 || totalKills >= 45) return FRENZY_STREAK_RANKS[2];
  return FRENZY_STREAK_RANKS[3];
}

export const UPGRADE_ORACLE_RANKS = Object.freeze([
  Object.freeze({
    id: 'oracle-grandmaster',
    rank: '星盘满阶司命大宗师',
    motto: '司命勋阶：多重超武星轨已同时轰鸣运转，每一次升级抉择都在将星渊战阵推向巅峰形态。',
  }),
  Object.freeze({
    id: 'oracle-archon',
    rank: '超武觉醒掌星官',
    motto: '司命勋阶：核心秘技已迈入超武觉醒或高阶共鸣，继续补齐暴击、极速与范围词条即可主宰战局。',
  }),
  Object.freeze({
    id: 'oracle-adept',
    rank: '星轨筑基司仪员',
    motto: '司命勋阶：攻防星轨初具雏形，留意带有超武共鸣提示的秘技卡片即可提前锁定进化路线。',
  }),
  Object.freeze({
    id: 'oracle-novice',
    rank: '初启星盘见习生',
    motto: '司命勋阶：第一缕星芒已注入星盘，任选顺手的异能武器与生存强化，逐步构筑你的专属流派。',
  }),
]);

/** getUpgradeOracleRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeOracleRank({ level = 1, evolutionsCount = 0, activeUpgradeCount = 0 } = {}) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const evos = Math.max(0, Math.floor(Number(evolutionsCount) || 0));
  const ups = Math.max(0, Math.floor(Number(activeUpgradeCount) || 0));
  if (evos >= 2 || lvl >= 14) return UPGRADE_ORACLE_RANKS[0];
  if (evos >= 1 || lvl >= 8) return UPGRADE_ORACLE_RANKS[1];
  if (lvl >= 3 || ups >= 2) return UPGRADE_ORACLE_RANKS[2];
  return UPGRADE_ORACLE_RANKS[3];
}

export const STAR_MEW_BOND_RANKS = Object.freeze([
  Object.freeze({
    id: 'mew-royal-admiral',
    rank: '九喵皇家星航大宗师',
    motto: '星宠勋阶：九喵已佩上宇航通讯金铃与领航王冠，与你并肩穿越无数超新星风暴直至黎明破晓。',
  }),
  Object.freeze({
    id: 'mew-wing-navigator',
    rank: '双翼巡星领航官',
    motto: '星宠勋阶：喷气星爪弹幕与英雄火力默契交织，深空巡航中的每一次圣坛狂热都有九喵振翼喝彩。',
  }),
  Object.freeze({
    id: 'mew-paw-escort',
    rank: '星爪护航同行客',
    motto: '星宠勋阶：九喵宇航舱面罩泛起柔光，紧贴你的侧翼自动发射追踪星爪，替你分担怪潮压力。',
  }),
  Object.freeze({
    id: 'mew-cabin-novice',
    rank: '初遇星宠见习生',
    motto: '星宠勋阶：九喵刚系好宇航领结准备随船出征，开启星海突围或无尽星潮即可召唤它伴飞助战。',
  }),
]);

/** getStarMewBondRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewBondRank({ runs = 0, bestTime = 0, hasStarPass = false, won = false } = {}) {
  const totalRuns = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  if ((won && (hasStarPass || totalRuns >= 8 || bt >= 360)) || (hasStarPass && bt >= 300)) return STAR_MEW_BOND_RANKS[0];
  if (won || hasStarPass || bt >= 210 || totalRuns >= 5) return STAR_MEW_BOND_RANKS[1];
  if (totalRuns >= 1 || bt >= 45) return STAR_MEW_BOND_RANKS[2];
  return STAR_MEW_BOND_RANKS[3];
}

export const TACTICAL_RELIC_ORIGIN_TALES = Object.freeze({
  revive_ankh: '来历秘闻：由黎明邮局铜钟余金与凤凰星云羽屑共铸，专为不愿在破晓前倒下的守夜人留住最后一口暖息。',
  star_magnet: '来历秘闻：九喵拆下旧导航仪的马蹄星磁芯改装而成，轻轻一按便能让散落旋臂的金色星尘乘风归巢。',
  cosmic_nova: '来历秘闻：星巫将蟹状超新星的一滴初生曙光封入琉璃星瓶，碎裂瞬间如万灯齐明、荡平周遭暗潮。',
  aegis_tonic: '来历秘闻：取第二章温室破晓花晨露与星海薄荷调配的圣盾甘露，饮下后周身会绽开四瓣翡翠护身花盾。',
});

/** getTacticalRelicOriginTale：根据查询条件与状态安全解析并返回目标数据。 */
export function getTacticalRelicOriginTale(itemId) {
  if (!itemId) return '';
  return TACTICAL_RELIC_ORIGIN_TALES[itemId] || '';
}

export const RELIC_ALCHEMIST_RANKS = Object.freeze([
  Object.freeze({
    id: 'alchemist-sovereign',
    rank: '星匣炼金司宝大宗师',
    motto: '炼宝勋阶：工坊永久星纹与战术圣物尽皆炉火纯青，举手投足间皆可化星尘为破晓奇珍。',
  }),
  Object.freeze({
    id: 'alchemist-master',
    rank: '秘匣调律掌宝官',
    motto: '炼宝勋阶：多项永久强化与战术秘宝已融会贯通，面对三阶段骨王亦能从容调遣星匣之力。',
  }),
  Object.freeze({
    id: 'alchemist-adept',
    rank: '携珍巡夜试宝客',
    motto: '炼宝勋阶：已在工坊点亮首批永久星纹，善用战术栏中的星磁、圣盾与星爆即可逆转危局。',
  }),
  Object.freeze({
    id: 'alchemist-novice',
    rank: '初启星匣见习生',
    motto: '炼宝勋阶：星海工坊的炼金炉火刚刚升起，带回骨片即可锻造永久属性并解锁战术圣物秘闻。',
  }),
]);

/** getRelicAlchemistRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getRelicAlchemistRank({ metaTotalLevels = 0, achievementsCount = 0, bestScore = 0 } = {}) {
  const m = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const a = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const sc = Math.max(0, Number(bestScore) || 0);
  if (m >= 16 || (m >= 10 && a >= 6) || sc >= 15000) return RELIC_ALCHEMIST_RANKS[0];
  if (m >= 8 || a >= 4 || sc >= 6000) return RELIC_ALCHEMIST_RANKS[1];
  if (m >= 2 || a >= 1 || sc >= 1200) return RELIC_ALCHEMIST_RANKS[2];
  return RELIC_ALCHEMIST_RANKS[3];
}

export const ENEMY_DAWN_ORIGIN_STORIES = Object.freeze({
  ghost: '睡前身世：原本是苔灯站台误点时刻表上飘落的粉笔圈，每逢深夜就在星海里迷迷糊糊找人问路，被星光轻轻拍醒后会化作一缕暖白星尘。',
  bat: '睡前身世：除夕烟花匣里没来得及升空的小爆竹，长出一对涂鸦小蝠翼在彗尾间乱窜，只要听见清脆铃声就会害羞地放慢脚步。',
  slime: '睡前身世：鲸落书库墨水瓶里滚出来的一滴星空果冻，圆滚滚的肚子里裹着没写完的标点符号，蹦跳时还会溅起微甜的果味星沫。',
  mage: '睡前身世：借月剧场后台走丢的发条木偶司仪，披着旧丝绒幕布练习抛接彩球，最佩服能看穿它弹道节拍的灵巧舞伴。',
  charger: '睡前身世：钟楼停摆那天溜出来的急脾气发条闹钟，总以为再不冲快一点就会错过明早的日出，绕开它的直线冲锋就能让它喘口气。',
  boss: '睡前身世：汇聚整片长夜未拆焦虑与旧钟摆重锤的守夜骨王，三顶王冠下其实藏着一颗盼望有人替它敲响破晓晨钟的柔软旧芯。',
});

/** getEnemyDawnOriginStory：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyDawnOriginStory(enemyId) {
  if (!enemyId) return '';
  return ENEMY_DAWN_ORIGIN_STORIES[enemyId] || '';
}

export const STAR_LORE_CHRONICLER_RANKS = Object.freeze([
  Object.freeze({
    id: 'star-lore-grandmaster',
    rank: '寰宇星史修撰大宗师',
    motto: '星史勋阶：六卷星海纪事、三位同伴誓约与全图鉴睡前身世尽数收齐，永夜星盘与黎明邮局的双重历史已由你合卷成书。',
  }),
  Object.freeze({
    id: 'star-lore-historiographer',
    rank: '星盘掌故编修官',
    motto: '星史勋阶：半数以上的星海纪事与邮局附信已被点亮，暗潮怪物的来历与克制之道皆了然于胸。',
  }),
  Object.freeze({
    id: 'star-lore-seeker',
    rank: '寻星问迹采风客',
    motto: '星史勋阶：已在手账中翻开首批星海纪事与怪物身世，继续深入猎户旋臂即可解锁更多跨界附信。',
  }),
  Object.freeze({
    id: 'star-lore-novice',
    rank: '初翻星卷见习生',
    motto: '星史勋阶：星海编年史的第一页正泛着微光，完成首局冒险或唤醒新同伴即可陆续揭晓深空往事。',
  }),
]);

/** getStarLoreChroniclerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarLoreChroniclerRank({ unlockedChronicles = 0, achievementsCount = 0, unlockedHeroes = 1, wins = 0 } = {}) {
  const ch = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const hr = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (ch >= 6 && (wn >= 1 || ac >= 6) && hr >= 3) return STAR_LORE_CHRONICLER_RANKS[0];
  if (ch >= 4 || ac >= 4 || hr >= 2) return STAR_LORE_CHRONICLER_RANKS[1];
  if (ch >= 2 || ac >= 1) return STAR_LORE_CHRONICLER_RANKS[2];
  return STAR_LORE_CHRONICLER_RANKS[3];
}

export const HERO_NIGHT_WATCH_DIARIES = Object.freeze({
  bone: Object.freeze({
    vigil: '守夜手记 · 小骨：「我把金色小皇冠擦得锃亮，今晚要是哪颗流星迷了路，一眼就能认出我的落脚点。」',
    dawn: '守夜手记 · 小骨（已见破晓）：「原来第五分钟的天边真的会泛起橘子糖色！下次还要带九喵一起接住第一束晨光。」',
  }),
  witch: Object.freeze({
    vigil: '守夜手记 · 星巫：「悬浮魔导书夹着第二章花房寄来的干花书签，每念完一页咒文，星云就会安静一分。」',
    dawn: '守夜手记 · 星巫（已见破晓）：「极光散去时，我把今夜收集的星轨抄进了黎明回信，连最冷的彗尾都变暖了。」',
  }),
  rogue: Object.freeze({
    vigil: '守夜手记 · 夜兔：「双刃护手上的疾风铃一响，连最急躁的发条闹钟怪都追不上我的残影。」',
    dawn: '守夜手记 · 夜兔（已见破晓）：「穿过整片暗潮替黎明邮局送达了加急晨报，兔耳上的薄荷结还沾着银河的晨露呢！」',
  }),
});

/** getHeroNightWatchDiary：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroNightWatchDiary(heroId = 'bone', save = null) {
  const entry = HERO_NIGHT_WATCH_DIARIES[heroId] || HERO_NIGHT_WATCH_DIARIES.bone;
  const reachedDawn = Boolean((save?.stats?.wins || 0) >= 1 || save?.achievements?.includes?.('win'));
  return reachedDawn ? entry.dawn : entry.vigil;
}

export const NIGHT_WATCH_SENTINEL_RANKS = Object.freeze([
  Object.freeze({
    id: 'sentinel-sovereign',
    rank: '永夜三冠守望大统领',
    motto: '守夜勋阶：小骨、星巫与夜兔三位守夜同伴尽皆觉醒并见证破晓，整座星海防线固若金汤。',
  }),
  Object.freeze({
    id: 'sentinel-commander',
    rank: '星垣秉烛巡夜官',
    motto: '守夜勋阶：已唤醒多位同伴并数次击退暗潮首领，守夜手记里写满了并肩作战的默契。',
  }),
  Object.freeze({
    id: 'sentinel-warden',
    rank: '执灯列阵守更卫',
    motto: '守夜勋阶：已踏出守夜巡航的坚实一步，积攒骨片即可唤醒星巫与夜兔共守长夜。',
  }),
  Object.freeze({
    id: 'sentinel-novice',
    rank: '初披星氅守夜生',
    motto: '守夜勋阶：金色小皇冠与太空绒靴已穿戴整齐，推开星盘大门即可写下第一页守夜手记。',
  }),
]);

/** getNightWatchSentinelRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getNightWatchSentinelRank({ unlockedHeroes = 1, runs = 0, wins = 0, bosses = 0 } = {}) {
  const hr = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (hr >= 3 && (wn >= 1 || bs >= 2)) return NIGHT_WATCH_SENTINEL_RANKS[0];
  if (hr >= 2 || wn >= 1 || bs >= 1 || rn >= 5) return NIGHT_WATCH_SENTINEL_RANKS[1];
  if (rn >= 1) return NIGHT_WATCH_SENTINEL_RANKS[2];
  return NIGHT_WATCH_SENTINEL_RANKS[3];
}

export const ASTRAL_WONDER_FIELD_NOTES = Object.freeze({
  frenzy: '勘星手记：「小骨把皇冠贴在星怒圣坛边听过——里面封存着半人马座三合星跃迁时的鼓点，一踩上去连投骨都会唱起快板。」',
  radiance: '勘星手记：「星巫认出辉光圣坛底座刻着黎明邮局花房的叶脉纹，温热的薄荷星雾一漫开，再冷的暗夜擦伤也会慢慢愈合。」',
  wealth: '勘星手记：「九喵每次路过星财圣坛都会开心摇晃尾尖星铃，四散在星云暗角里的金星立刻排着队跳进宇航小背包。」',
  meteor_pod: '勘星手记：「夜兔说流星奇遇礼匣系着月光剧场的同款金丝带，敲开匣盖时蹦出的草莓爱心还带着刚出炉的甜香。」',
});

/** getAstralWonderFieldNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralWonderFieldNote(wonderId = '') {
  return ASTRAL_WONDER_FIELD_NOTES[wonderId] || '';
}

export const COSMIC_CARTOGRAPHER_RANKS = Object.freeze([
  Object.freeze({
    id: 'cartographer-grandmaster',
    rank: '四象星域测绘大宗师',
    motto: '测绘勋阶：已踏遍深空脉冲双星与球状星团并见证破晓，整幅永夜星海航图尽收卷中。',
  }),
  Object.freeze({
    id: 'cartographer-navigator',
    rank: '双垣航标司星官',
    motto: '测绘勋阶：已在多轮远征中点亮数处深空圣坛与星史坐标，距离绘完终极星图仅一步之遥。',
  }),
  Object.freeze({
    id: 'cartographer-surveyor',
    rank: '巡星掌灯绘图师',
    motto: '测绘勋阶：已在星海航道标定首批圣坛与流星礼匣航标，继续深入长夜可补齐高阶星域记录。',
  }),
  Object.freeze({
    id: 'cartographer-apprentice',
    rank: '初展星卷见习生',
    motto: '测绘勋阶：空白羊皮星卷已在工坊铺展，出航点亮圣坛与敲开流星礼匣即可记下第一笔勘星坐标。',
  }),
]);

/** getCosmicCartographerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCosmicCartographerRank({ runs = 0, bestTime = 0, unlockedChronicles = 0, wins = 0 } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  const ch = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (wn >= 1 && ch >= 5 && bt >= 300) return COSMIC_CARTOGRAPHER_RANKS[0];
  if (ch >= 3 || bt >= 180 || rn >= 5) return COSMIC_CARTOGRAPHER_RANKS[1];
  if (rn >= 1 || bt >= 60) return COSMIC_CARTOGRAPHER_RANKS[2];
  return COSMIC_CARTOGRAPHER_RANKS[3];
}

export const BOSS_STAGE_REDEMPTION_EPILOGUES = Object.freeze({
  1: '赎星终章 · 提灯守墓人：「铁笼散去火药烟尘后，守墓人重新提起了雾港站台的暖黄引路灯，在星渊渡口替迷途旅人照亮归航船板。」',
  2: '赎星终章 · 腐败骑士：「卸下沉重暗红甲胄的旧卫拾起了一枚海崖风铃，把双月战戟插在星桥边化作了守望晨风的航标旗杆。」',
  3: '赎星终章 · 永夜骨王：「五芒晶冠上的停摆裂痕被第一缕破晓金光抚平，曾经挽留黑夜的领主终于微笑着替黎明邮局敲响了报晓钟。」',
});

/** getBossStageRedemptionEpilogue：根据查询条件与状态安全解析并返回目标数据。 */
export function getBossStageRedemptionEpilogue(stage = 1, save = null) {
  const st = Math.max(1, Math.min(3, Math.floor(Number(stage) || 1)));
  const redeemed = Boolean((save?.stats?.bosses || 0) >= 1 || (save?.stats?.wins || 0) >= 1);
  if (!redeemed) return '';
  return BOSS_STAGE_REDEMPTION_EPILOGUES[st] || '';
}

export const DAWN_REDEEMER_RANKS = Object.freeze([
  Object.freeze({
    id: 'redeemer-sovereign',
    rank: '三王归晓赎星大宗师',
    motto: '赎星勋阶：提灯守墓人、腐败骑士与永夜骨王皆在晨光中卸下执念，整片星渊化作通往明天的安宁航道。',
  }),
  Object.freeze({
    id: 'redeemer-paladin',
    rank: '双冠破夜涤尘官',
    motto: '赎星勋阶：已多次击碎首领暗潮铁冠并点亮赎星终章，距离迎来永夜骨王的圆满晨钟近在咫尺。',
  }),
  Object.freeze({
    id: 'redeemer-vanguard',
    rank: '初碎铁笼引光卫',
    motto: '赎星勋阶：已成功化解暗夜首领的试炼，可在怪物图鉴中品读三阶领主的赎星终章。',
  }),
  Object.freeze({
    id: 'redeemer-watchman',
    rank: '执炬候阵巡星生',
    motto: '赎星勋阶：每逢 01:30、03:00 与 05:00 首领降临，击败任意阶段领主即可在图鉴解锁赎星终章。',
  }),
]);

/** getDawnRedeemerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnRedeemerRank({ bosses = 0, wins = 0, kills = 0 } = {}) {
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  if (wn >= 1 && bs >= 3) return DAWN_REDEEMER_RANKS[0];
  if (bs >= 2 || wn >= 1) return DAWN_REDEEMER_RANKS[1];
  if (bs >= 1 || kl >= 150) return DAWN_REDEEMER_RANKS[2];
  return DAWN_REDEEMER_RANKS[3];
}

export const SYNERGY_AWAKENING_CHRONICLES = Object.freeze({
  'soul-ring': '觉醒纪事：「星巫把拾光寄来的羽毛书签系上环身星轨，四枚守护星灵顿时长出炽天双翼，化作永不熄灭的月蚀金轮。」',
  thunder: '觉醒纪事：「小骨在脉冲双星航道高举投骨引落第一道金雷，从此每一次脉搏跳动都会唤来贯穿天幕的雷霆天柱。」',
  'bone-storm': '觉醒纪事：「九喵把宇航背包里的备用骨片一口气抛向星风漩涡，漫天回旋的新月骨镰瞬间织成了密不透风的黄金风暴。」',
  'frost-nova': '觉醒纪事：「夜兔踏过冰火山卫星喷流时带回六棱霜晶，每当寒霜凝结的敌影碎裂，整片深空都会绽放璀璨冰星超新星。」',
});

/** getSynergyAwakeningChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getSynergyAwakeningChronicle(synergyId = '') {
  return SYNERGY_AWAKENING_CHRONICLES[synergyId] || '';
}

export const SUPERWEAPON_MAESTRO_RANKS = Object.freeze([
  Object.freeze({
    id: 'maestro-grandmaster',
    rank: '四象超武星律大宗师',
    motto: '超武勋阶：月蚀星轮、雷霆共鸣、白骨风暴与极寒星爆尽皆融会贯通，星海战局尽在指尖星律之中。',
  }),
  Object.freeze({
    id: 'maestro-conductor',
    rank: '双极共鸣铸星官',
    motto: '超武勋阶：已熟练驾驭高阶技能协同与工坊永久强化，距离谱写四象满编超武交响仅一步之遥。',
  }),
  Object.freeze({
    id: 'maestro-harmonist',
    rank: '初窥奥义调律者',
    motto: '超武勋阶：已在单局升级中触及超武共鸣门槛，凑齐对应主被动等级即可唤醒超武终极形态。',
  }),
  Object.freeze({
    id: 'maestro-apprentice',
    rank: '研读星谱学徒生',
    motto: '超武勋阶：工坊四组超武配方星谱已展开，在战局中集齐对应技能组合即可触发华丽超武进化。',
  }),
]);

/** getSuperweaponMaestroRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSuperweaponMaestroRank({ maxLevel = 1, wins = 0, bosses = 0, metaTotalLevels = 0 } = {}) {
  const lv = Math.max(1, Math.floor(Number(maxLevel) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  if (wn >= 1 && lv >= 12 && mt >= 8) return SUPERWEAPON_MAESTRO_RANKS[0];
  if (lv >= 10 || bs >= 2 || mt >= 5) return SUPERWEAPON_MAESTRO_RANKS[1];
  if (lv >= 5 || mt >= 2) return SUPERWEAPON_MAESTRO_RANKS[2];
  return SUPERWEAPON_MAESTRO_RANKS[3];
}

export const ACHIEVEMENT_CORONATION_TOASTS = Object.freeze({
  first_run: '授勋贺词：「九喵替你把第一枚出航星章别在披风领口——敢在长夜迈出第一步的人，就已经赢了一半！」',
  kill100: '授勋贺词：「雾港站台的清扫铜铃为你连响三声，整条星海驿道都变得敞亮干净。」',
  kill1000: '授勋贺词：「千敌散尽后的猎户旋臂星尘如雪，连蓝页都把你的战绩抄进了星海头版！」',
  boss1: '授勋贺词：「第一顶暗潮王冠化作漫天金星，黎明邮局的钟摆为你多添了一道凯旋回音。」',
  level10: '授勋贺词：「十重星辉在脚下绽放成满编星阵，星巫忍不住为你鼓掌喝彩！」',
  survive180: '授勋贺词：「熬过最深的三分钟子夜寒潮，天际线已经能望见黎明邮局的暖黄天窗。」',
  win: '授勋贺词：「五分钟永夜终于迎来橘金破晓！阿拾与拾光在星桥彼端收到了你护送的晨光。」',
  allheroes: '授勋贺词：「小骨、星巫与夜兔在篝火旁碰杯同庆，三位守夜同伴自此再也不怕长夜漫漫！」',
});

/** getAchievementCoronationToast：根据查询条件与状态安全解析并返回目标数据。 */
export function getAchievementCoronationToast(achievementId = '') {
  return ACHIEVEMENT_CORONATION_TOASTS[achievementId] || '';
}

export const STAR_LAUREATE_HALL_RANKS = Object.freeze([
  Object.freeze({
    id: 'laureate-sovereign',
    rank: '八冠满堂星殿桂冠王',
    motto: '桂冠勋阶：八项星海传奇成就与授勋贺词全数镌刻入殿，整座万神星廊为你彻夜长明。',
  }),
  Object.freeze({
    id: 'laureate-chancellor',
    rank: '六勋耀夜司勋官',
    motto: '桂冠勋阶：多枚高阶成就桂冠已收入囊中，再接再厉即可点亮全部八席星殿贺词。',
  }),
  Object.freeze({
    id: 'laureate-knight',
    rank: '三章初镌授勋卫',
    motto: '桂冠勋阶：星殿石碑已刻下你的首批功勋，每达成一项成就都能获赠骨片与专属授勋贺词。',
  }),
  Object.freeze({
    id: 'laureate-aspirant',
    rank: '仰望星廊候勋生',
    motto: '桂冠勋阶：万神星廊的八座桂冠灯台正待点亮，完成任意冒险里程碑即可领取骨片与授勋贺词。',
  }),
]);

/** getStarLaureateHallRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarLaureateHallRank({ achievementsCount = 0, wins = 0, bestScore = 0 } = {}) {
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const sc = Math.max(0, Math.floor(Number(bestScore) || 0));
  if (ac >= 8) return STAR_LAUREATE_HALL_RANKS[0];
  if (ac >= 5 || (ac >= 4 && wn >= 1)) return STAR_LAUREATE_HALL_RANKS[1];
  if (ac >= 2 || sc >= 1500) return STAR_LAUREATE_HALL_RANKS[2];
  return STAR_LAUREATE_HALL_RANKS[3];
}

export const WORKSHOP_CRAFT_CHRONICLES = Object.freeze({
  damage: '匠造轶事：「小骨把流星炉膛烧到金橘色，替每一枚备用骨片都淬上了半人马座的恒星余温。」',
  vitality: '匠造轶事：「星巫往护身内衬里织进了玻璃花房寄来的春藤柔丝，撞上冲击波时就像跌进软绵绵的云朵里。」',
  haste: '匠造轶事：「夜兔给护腕轴承滴了两滴海崖钟楼的特调星油，抬手挥刃时连风声都快了半拍。」',
  magnet: '匠造轶事：「九喵把最心爱的小鱼干磁铁嵌进罗盘底座，再偏僻角落里的金星也会乖乖滚回脚边。」',
  luck: '匠造轶事：「苔球偷偷在幸运符背面按了一枚四叶草绿印，每次升级翻牌都更容易遇见心仪星技。」',
});

/** getWorkshopCraftChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getWorkshopCraftChronicle(metaId = '') {
  return WORKSHOP_CRAFT_CHRONICLES[metaId] || '';
}

export const STARFORGE_GRANDMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'starforge-grandmaster',
    rank: '五艺满阶铸星大匠师',
    motto: '铸星勋阶：工坊五项永久强化炉火纯青，每一局出航都披挂着满阶星辉底蕴。',
  }),
  Object.freeze({
    id: 'starforge-warden',
    rank: '炉火纯青司锻官',
    motto: '铸星勋阶：多项核心永久强化已成型，继续收集骨片即可将五门星艺尽数推至满阶。',
  }),
  Object.freeze({
    id: 'starforge-artisan',
    rank: '初燃星炉学徒匠',
    motto: '铸星勋阶：星海工坊的锻炉已升起暖火，每次点亮强化槽位都在为破晓积累实力。',
  }),
  Object.freeze({
    id: 'starforge-novice',
    rank: '候火备锤见习生',
    motto: '铸星勋阶：五座星艺锻台已在工坊列阵，带回冒险骨片即可开启永久属性强化。',
  }),
]);

/** getStarforgeGrandmasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarforgeGrandmasterRank({ metaTotalLevels = 0, bones = 0, wins = 0 } = {}) {
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const bn = Math.max(0, Math.floor(Number(bones) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (mt >= 20 || (mt >= 15 && wn >= 1)) return STARFORGE_GRANDMASTER_RANKS[0];
  if (mt >= 10 || (mt >= 6 && bn >= 200)) return STARFORGE_GRANDMASTER_RANKS[1];
  if (mt >= 2 || bn >= 80) return STARFORGE_GRANDMASTER_RANKS[2];
  return STARFORGE_GRANDMASTER_RANKS[3];
}

export const CHRONICLE_KEEPER_MARGINALIA = Object.freeze({
  first_awakening: '司书眉批：「蓝页在星历扉页注道：每一封尚未拆封的梦，都会在猎户臂外缘结成一颗温热晨星。」',
  meteor_whisper: '司书眉批：「九喵在页脚按了一枚沾着星尘的小梅花爪印，旁边画着三盒系好金丝带的流星礼匣。」',
  shrine_resonance: '司书眉批：「归先生比对星盘刻度后写下：三座圣坛的共鸣频率，恰好与海崖灯塔的晨钟同拍。」',
  overlord_crown: '司书眉批：「小骨在卷边添了一笔：停摆王冠松开的那一秒，连炸弹骨王都听见了黎明火车的远笛。」',
  trinity_pact: '司书眉批：「星巫与夜兔把三色丝带编成书签夹在此页，背面写着：有伙伴并肩的夜空从不寒冷。」',
  dawn_post_horizon: '司书眉批：「拾光在终卷天头画下一轮微笑的小太阳——星海尽头与黎明邮局，原本就是同一扇门。」',
});

/** getChronicleKeeperMarginalia：根据查询条件与状态安全解析并返回目标数据。 */
export function getChronicleKeeperMarginalia(chronicleId = '') {
  return CHRONICLE_KEEPER_MARGINALIA[chronicleId] || '';
}

export const STAR_SCRIPTORIUM_RANKS = Object.freeze([
  Object.freeze({
    id: 'scriptorium-grand-archivist',
    rank: '六卷星史总纂大司书',
    motto: '修卷勋阶：六篇星海纪事与司书眉批尽数展卷，永夜星盘与黎明邮局的前世今生一览无遗。',
  }),
  Object.freeze({
    id: 'scriptorium-chronicler',
    rank: '四纪掌卷星史官',
    motto: '修卷勋阶：过半星海纪事已收录入册，推进首领与同伴里程碑即可补齐整部星史长卷。',
  }),
  Object.freeze({
    id: 'scriptorium-scribe',
    rank: '双篇录星执简人',
    motto: '修卷勋阶：星海纪事册已点亮多篇往事，每解锁一卷都能品读伙伴们留下的司书眉批。',
  }),
  Object.freeze({
    id: 'scriptorium-novice',
    rank: '初展星简候史生',
    motto: '修卷勋阶：首卷《永夜星盘与未寄出的梦》已为你翻开，出航探索即可陆续解锁六卷星海秘史。',
  }),
]);

/** getStarScriptoriumRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarScriptoriumRank({ unlockedChronicles = 0, runs = 0, wins = 0, bosses = 0 } = {}) {
  const uc = Math.max(0, Math.floor(Number(unlockedChronicles) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (uc >= 6 && (wn >= 1 || bs >= 1)) return STAR_SCRIPTORIUM_RANKS[0];
  if (uc >= 4 || bs >= 1) return STAR_SCRIPTORIUM_RANKS[1];
  if (uc >= 2 || rn >= 1) return STAR_SCRIPTORIUM_RANKS[2];
  return STAR_SCRIPTORIUM_RANKS[3];
}

export const ENEMY_PEACE_EPILOGUES = Object.freeze({
  ghost: '破晓归宿：「第一缕晨光洒下时，小骷髅把头顶的迎春幼苗种回了苔灯站台花坛，安心趴在长椅边晒太阳。」',
  bat: '破晓归宿：「卸下引信的小翼炸弹变成了月光剧场的舞台追光球，每晚替谢幕演员洒下不烫手的金粉。」',
  slime: '破晓归宿：「海胆星雷收起尖刺化作温室天窗下的储露水晶球，替归先生自动浇灌每一盆晨曦花苞。」',
  mage: '破晓归宿：「摘下兜帽的星咒骨师回到鲸落图书馆当夜班校书员，用星辉魔杖替蓝页整理散落的书签。」',
  charger: '破晓归宿：「不再横冲直撞的重装炸弹当上了黎明邮局的包裹推车员，再沉的越冬礼匣也能稳稳送上山坡。」',
  boss: '破晓归宿：「停摆怀表重新滴答作响后，炸弹骨王坐在海崖钟楼顶层泡起了热麦茶，替每一班早安列车报时。」',
});

/** getEnemyPeaceEpilogue：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnemyPeaceEpilogue(enemyId = '', save = null) {
  if (!enemyId || !ENEMY_PEACE_EPILOGUES[enemyId]) return '';
  if (save && (Number(save?.stats?.wins) || 0) < 1 && (Number(save?.stats?.kills) || 0) < 100) return '';
  return ENEMY_PEACE_EPILOGUES[enemyId];
}

export const DAWN_PEACEKEEPER_RANKS = Object.freeze([
  Object.freeze({
    id: 'peacekeeper-grand-marshal',
    rank: '六族化敌为友破晓元帅',
    motto: '安魂勋阶：六类躁动夜影皆在晨光中觅得温柔归宿，永夜星盘彻底化作安宁祥和的破晓航道。',
  }),
  Object.freeze({
    id: 'peacekeeper-warden',
    rank: '四境安魂星海巡守',
    motto: '安魂勋阶：大批焦躁怪潮已被星光抚平，怪物图鉴中已解锁各族破晓归宿后记。',
  }),
  Object.freeze({
    id: 'peacekeeper-guardian',
    rank: '初平躁影护航卫士',
    motto: '安魂勋阶：已在星盘前线稳住阵脚，累计击败满百或达成一次破晓即可解锁怪物破晓归宿志。',
  }),
  Object.freeze({
    id: 'peacekeeper-cadet',
    rank: '执灯巡夜见习哨兵',
    motto: '安魂勋阶：永夜星盘上的躁动骷髅与炸弹正待安抚，出航守护未寄出的梦即可提升安魂勋阶。',
  }),
]);

/** getDawnPeacekeeperRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnPeacekeeperRank({ kills = 0, wins = 0, bosses = 0 } = {}) {
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (wn >= 1 && bs >= 3 && kl >= 500) return DAWN_PEACEKEEPER_RANKS[0];
  if (wn >= 1 || kl >= 250 || bs >= 2) return DAWN_PEACEKEEPER_RANKS[1];
  if (kl >= 50 || bs >= 1) return DAWN_PEACEKEEPER_RANKS[2];
  return DAWN_PEACEKEEPER_RANKS[3];
}

export const MODE_JUBILEE_EPIGRAPHS = Object.freeze({
  standard: '百廿航志：「五分钟星海守夜，替黎明邮局挡住最后一波焦躁流星。」',
  endless: '百廿航志：「深空星潮无远弗届，每一次刷新生存纪录都在拓展星盘边疆。」',
  daily: '百廿航志：「全宇宙共享同一枚星历种子，小骨与你在今日星轨公平竞技。」',
});

/** getModeJubileeEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getModeJubileeEpigraph(modeId = 'standard') {
  return MODE_JUBILEE_EPIGRAPHS[modeId] || '';
}

export const SHRINE_BLESSING_INSCRIPTIONS = Object.freeze({
  frenzy: '圣坛铭文：「星怒方尖碑刻着猎户座战歌，踏入光环的勇者将沐浴日冕攻速狂飙。」',
  radiance: '圣坛铭文：「星泉圣坛流淌着温室寄来的晨露甘霖，温柔抚平每一道擦伤。」',
  wealth: '圣坛铭文：「聚星圣坛连通九喵的星盘罗盘，四面八方的金星皆向你奔涌而来。」',
});

/** getShrineBlessingInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getShrineBlessingInscription(kind = 'frenzy') {
  return SHRINE_BLESSING_INSCRIPTIONS[kind] || '';
}

export const JUBILEE_STAR_ADMIRAL_RANKS = Object.freeze([
  Object.freeze({
    id: 'jubilee-star-admiral',
    rank: '百廿星纪破晓大统帅',
    motto: '百廿星勋：三位同伴、八项成就、工坊锻造与破晓通关交相辉映，百廿版本的浩瀚星海为你奏响凯歌！',
  }),
  Object.freeze({
    id: 'jubilee-fleet-commander',
    rank: '百廿银河巡航统领',
    motto: '百廿星勋：已在星海多次率队突围并点亮多项核心荣誉，距离百廿大统帅仅一步之遥。',
  }),
  Object.freeze({
    id: 'jubilee-vanguard-captain',
    rank: '百廿星盘执炬先锋',
    motto: '百廿星勋：星海航志已记录下你的勇敢航迹，继续收集骨片与成就即可晋升百廿星勋。',
  }),
  Object.freeze({
    id: 'jubilee-starlight-ensign',
    rank: '百廿启航见习星卫',
    motto: '百廿星勋：百廿庆典的深空星盘已点亮航标，选择模式出击即可开启你的传奇星纪。',
  }),
]);

/** getJubileeStarAdmiralRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getJubileeStarAdmiralRank({ achievementsCount = 0, unlockedHeroes = 1, metaTotalLevels = 0, wins = 0 } = {}) {
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const mt = Math.max(0, Math.floor(Number(metaTotalLevels) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if (ac >= 8 && uh >= 3 && wn >= 1) return JUBILEE_STAR_ADMIRAL_RANKS[0];
  if (ac >= 5 || wn >= 1 || mt >= 10) return JUBILEE_STAR_ADMIRAL_RANKS[1];
  if (ac >= 2 || uh >= 2 || mt >= 2) return JUBILEE_STAR_ADMIRAL_RANKS[2];
  return JUBILEE_STAR_ADMIRAL_RANKS[3];
}

export const UPGRADE_CONSTELLATION_NOTES = Object.freeze({
  damage: '星辰秘注：对应猎户座参宿四火核，每一击都裹挟着恒星炉膛的滚烫骨力。',
  haste: '星辰秘注：对应天鹰座牛郎疾风轨，抬手之间便能织出密不透风的流光弹幕。',
  speed: '星辰秘注：对应飞马座翼宿星风，脚下星环轻旋即可优雅掠过重重包围。',
  vitality: '星辰秘注：对应巨蟹座蜂巢暖星团，替远航的小身板稳稳添上一层温润护甲。',
  regen: '星辰秘注：对应宝瓶座甘霖星流，呼吸吐纳间源源不断修补受损骨纹。',
  magnet: '星辰秘注：对应北极星罗盘磁极，散落深空的金星听见召唤便会自动归航。',
  multishot: '星辰秘注：对应双子座并蒂双星，每次挥杖都会唤出并肩同行的伴飞星弹。',
  pierce: '星辰秘注：对应天箭座破云星矢，锋芒所向可一气贯穿整列焦躁怪潮。',
  crit: '星辰秘注：对应天狼星耀斑闪烁，关键时刻必能迸发一锤定音的璀璨金芒。',
  orbit: '星辰秘注：对应土星卡西尼牧羊星环，飞翼星灵将昼夜不息环绕守护你的身侧。',
  lightning: '星辰秘注：对应木星极光雷暴带，引动天穹等离子光柱瞬间涤荡群敌。',
  blast: '星辰秘注：对应蟹状星云超新星余晖，击退强敌时绽放出绚烂的连锁星火。',
  freeze: '星辰秘注：对应海王星冰晶环带，凛冽寒霜可令横冲直撞的炸弹怪放慢脚步。',
  vampirism: '星辰秘注：对应凤凰座涅槃星云，在激烈突围中将战意转化为生生不息的活力。',
  shield: '星辰秘注：对应仙女座守护星冕，凝结透明冰蓝圣盾替你稳稳挡下致命冲击。',
  luck: '星辰秘注：对应昴宿七姊妹吉星，每次升级翻牌都更容易邂逅心仪的超武契机。',
  range: '星辰秘注：对应半人马座远航灯塔，让守护火力跨越更辽阔的星盘疆域。',
  size: '星辰秘注：对应大犬座巨星日冕，充盈星辉令每枚飞弹都化作威势十足的满月。',
});

/** getUpgradeConstellationNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getUpgradeConstellationNote(upgradeId = '') {
  return UPGRADE_CONSTELLATION_NOTES[upgradeId] || '';
}

export const CONSTELLATION_WEAVER_RANKS = Object.freeze([
  Object.freeze({
    id: 'weaver-grand-astrologer',
    rank: '十八星技万象大星师',
    motto: '织星勋阶：十八门星辰秘技与超武星轨融会贯通，举手投足皆成浩瀚星图。',
  }),
  Object.freeze({
    id: 'weaver-star-arbiter',
    rank: '十阶贯星司命官',
    motto: '织星勋阶：已在单局升至高阶并点亮多条星座共鸣，升级翻牌时可细读各技星辰秘注。',
  }),
  Object.freeze({
    id: 'weaver-constellation-adept',
    rank: '五芒初聚织星人',
    motto: '织星勋阶：已熟悉多种武器与生存星技搭配，凑齐协同条件即可唤醒四大进化超武。',
  }),
  Object.freeze({
    id: 'weaver-stargazer-novice',
    rank: '仰观星图见习生',
    motto: '织星勋阶：拾取金色经验星晶升级时，每张星技卡都会为你揭示对应的星座秘注。',
  }),
]);

/** getConstellationWeaverRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getConstellationWeaverRank({ maxLevel = 1, wins = 0, runs = 0, achievementsCount = 0 } = {}) {
  const ml = Math.max(1, Math.floor(Number(maxLevel) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const ac = Math.max(0, Math.floor(Number(achievementsCount) || 0));
  if (ml >= 12 && wn >= 1 && ac >= 6) return CONSTELLATION_WEAVER_RANKS[0];
  if (ml >= 8 || wn >= 1 || ac >= 4) return CONSTELLATION_WEAVER_RANKS[1];
  if (ml >= 4 || rn >= 2) return CONSTELLATION_WEAVER_RANKS[2];
  return CONSTELLATION_WEAVER_RANKS[3];
}

export const DAILY_WEEKDAY_CONSTELLATIONS = Object.freeze({
  0: '七曜星宿：日曜金乌宿当值——炽金日冕照彻深空星盘，今日试炼宜稳守走位节奏、借超武星环一举荡平骨潮。',
  1: '七曜星宿：月曜玉兔宿当值——清辉银弧萦绕陨石航道，今日试炼宜巧用无敌冲刺穿梭弹幕，静候流星礼匣降临。',
  2: '七曜星宿：火曜荧惑宿当值——赤焰星风鼓荡猎户旋臂，今日试炼宜优先淬炼暴击与投射物威能，速破首领护盾。',
  3: '七曜星宿：水曜辰星宿当值——极光寒流掠过冰晶彗尾，今日试炼宜搭配霜冻与连锁闪电控场，化险境为通途。',
  4: '七曜星宿：木曜岁星宿当值——苍翠星云滋养九喵星锚，今日试炼宜广纳经验星晶提前升阶，构筑不灭续航星阵。',
  5: '七曜星宿：金曜太白宿当值——启明晨星高悬破晓天幕，今日试炼宜精准卡位点亮星海圣坛，赢取狂热双倍高分。',
  6: '七曜星宿：土曜镇星宿当值——卡西尼金环稳镇引力漩涡，今日试炼宜步步为营积攒护盾与再生，决胜三阶骨王。',
});

/** getDailyWeekdayConstellation：根据查询条件与状态安全解析并返回目标数据。 */
export function getDailyWeekdayConstellation(dailyKey = '') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dailyKey || '').trim());
  if (!match) return DAILY_WEEKDAY_CONSTELLATIONS[0];
  const utcDay = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
  return DAILY_WEEKDAY_CONSTELLATIONS[utcDay] || DAILY_WEEKDAY_CONSTELLATIONS[0];
}

export const CELESTIAL_ARBITER_RANKS = Object.freeze([
  Object.freeze({
    id: 'arbiter-grand-sovereign',
    rank: '七曜巡天大司辰',
    motto: '司辰勋阶：历经多日固定种子星试并屡创高分捷报，七曜星宿的潮汐律动皆在你掌心推演之中。',
  }),
  Object.freeze({
    id: 'arbiter-quadrant-judge',
    rank: '四象执星试炼官',
    motto: '司辰勋阶：已在每日试炼与深空突围中斩获亮眼纪录，每天零点更新的七曜星盘都在静候你刷新榜首。',
  }),
  Object.freeze({
    id: 'arbiter-twin-star-seeker',
    rank: '双曜叩关巡星客',
    motto: '司辰勋阶：已踏足每日固定种子试炼场，在无永久加成的纯粹星盘中磨砺真正的走位锋芒。',
  }),
  Object.freeze({
    id: 'arbiter-novice-watcher',
    rank: '初踏星坛观象生',
    motto: '司辰勋阶：备战页可随时切换每日试炼，体验当日七曜星宿当值星盘并留下你的今日最高分。',
  }),
]);

/** getCelestialArbiterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCelestialArbiterRank({ dailyCount = 0, bestDailyScore = 0, runs = 0, wins = 0 } = {}) {
  const dc = Math.max(0, Math.floor(Number(dailyCount) || 0));
  const bs = Math.max(0, Math.floor(Number(bestDailyScore) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  if ((dc >= 5 && bs >= 1800) || (dc >= 3 && wn >= 2 && bs >= 1200)) return CELESTIAL_ARBITER_RANKS[0];
  if (dc >= 2 || bs >= 900 || wn >= 1) return CELESTIAL_ARBITER_RANKS[1];
  if (dc >= 1 || rn >= 2) return CELESTIAL_ARBITER_RANKS[2];
  return CELESTIAL_ARBITER_RANKS[3];
}

export const WAVE_MILESTONE_DISPATCHES = Object.freeze({
  1: '星潮战报：第一波启明星雨初落，巡逻小骷髅刚刚苏醒，正是拾取经验星晶点亮核心星技的黄金窗口。',
  2: '星潮战报：第二波插翅圆炸弹掠过陨石带，保持环绕走位即可将散落星晶尽数收入囊中。',
  3: '星潮战报：第三波提灯守墓人率领前哨骨潮逼近，留意地面蓄力红圈并用冲刺无敌帧稳稳破阵。',
  4: '星潮战报：第四波尖刺海胆雷编队合围，建议构筑环绕星刃或霜冻星环撑起近身安全屏障。',
  5: '星潮战报：第五波星海圣坛光柱频现，立于光圈充能即可唤醒星怒狂飙与遍地星晶雨。',
  6: '星潮战报：第六波腐败骑士挥舞战戟降临，高阶穿透与连锁闪电可迅速瓦解其重甲护卫。',
  7: '星潮战报：第七波双尾彗星划破深空，流星礼匣携满阶进化契机坠入星盘中央。',
  8: '星潮战报：第八波 TNT 火药桶与星骨巫师交织齐射，借超武星轨反制弹幕即可连斩破百。',
  9: '星潮战报：第九波破晓前最浓重的永夜星雾翻涌，稳住护盾与再生迎接最终决战。',
  10: '星潮战报：第十波永夜骨王张开深渊双翼亲临星盘，跨越此关即向黎明邮局发回破晓捷报！',
});

/** getWaveMilestoneDispatch：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaveMilestoneDispatch(wave = 1) {
  const w = Math.max(1, Math.min(10, Math.floor(Number(wave) || 1)));
  return WAVE_MILESTONE_DISPATCHES[w] || WAVE_MILESTONE_DISPATCHES[1];
}

export const STAR_WAVE_COMMANDER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wave-commander-supreme',
    rank: '十波破晓星舰大统帅',
    motto: '统帅勋阶：正面击穿十波永夜星潮与三阶炸弹骨王，深空航道每一波星潮战报皆冠以你的破晓军功。',
  }),
  Object.freeze({
    id: 'wave-commander-vanguard',
    rank: '六波镇海先锋官',
    motto: '统帅勋阶：已深入中高波次星潮并多次重创首领，凑齐超武配方即可一举突破第十波迎回黎明。',
  }),
  Object.freeze({
    id: 'wave-commander-ensign',
    rank: '三波迎潮巡航尉',
    motto: '统帅勋阶：已稳步度过前哨骨潮考验，结算战报将为你记录每次推进的最高波次纪事。',
  }),
  Object.freeze({
    id: 'wave-commander-cadet',
    rank: '初入星潮新锐兵',
    motto: '统帅勋阶：每推进 30 秒将迈入新一波星潮，坚持越久解锁的星潮战报越恢弘。',
  }),
]);

/** getStarWaveCommanderRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarWaveCommanderRank({ bestTime = 0, bosses = 0, wins = 0, runs = 0 } = {}) {
  const bt = Math.max(0, Number(bestTime) || 0);
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (wn >= 1 && (bt >= 300 || bs >= 3)) return STAR_WAVE_COMMANDER_RANKS[0];
  if (bt >= 180 || bs >= 1 || wn >= 1) return STAR_WAVE_COMMANDER_RANKS[1];
  if (bt >= 60 || rn >= 2) return STAR_WAVE_COMMANDER_RANKS[2];
  return STAR_WAVE_COMMANDER_RANKS[3];
}

// v126.0.0: Astral Sanctuary Chants, Hero Evolution Ballads & 4-Tier Sanctuary Hierophant Ranks
export const ASTRAL_SANCTUARY_CHANTS = Object.freeze({
  frenzy: '圣域回响：四柱星怒圣坛的黄金钟磬齐鸣，双月圣托将星冕热流注入你的每一次挥杖与疾跑。',
  radiance: '圣域回响：圣辉圣坛升起暖粉晨曦光柱，翼护星心抚平创伤并将周遭暗潮化作温柔涟漪。',
  wealth: '圣域回响：聚星圣坛旋开湛蓝引力罗盘，散落深空的金色星芒与骨片皆循着钟声汇聚而来。',
  meteor_pod: '圣域回响：系着双月丝带的流星礼匣自天外轻落，敲开漆金匣盖即有漫天星礼与祝福跃出。',
});

/** getAstralSanctuaryChant：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralSanctuaryChant(wonderId) {
  return ASTRAL_SANCTUARY_CHANTS[String(wonderId || '')] || '';
}

export const HERO_EVOLUTION_BALLADS = Object.freeze({
  bone: '破晓战歌：小骨轻叩星冕权杖护钟，骨片与金星在披风金环间共鸣成守护黎明的骑士圆舞曲。',
  witch: '破晓战歌：骨巫摇响帽檐双星风铃，新月法杖引动极寒与奥术星环，在静谧深空织就破晓诗篇。',
  rogue: '破晓战歌：夜骨扬起缀铃星芒长巾，双刃划破夜幕留下一串流光残影，替远航旅人劈开晨曦航道。',
});

/** getHeroEvolutionBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroEvolutionBallad(heroId, evolutions = []) {
  const base = HERO_EVOLUTION_BALLADS[String(heroId || '')] || HERO_EVOLUTION_BALLADS.bone;
  const evoCount = Array.isArray(evolutions) ? evolutions.length : 0;
  if (evoCount >= 2) return `${base}（本局已奏响 ${evoCount} 重超武交响）`;
  if (evoCount === 1) return `${base}（本局已觉醒超武终章共鸣）`;
  return base;
}

export const SANCTUARY_HIEROPHANT_RANKS = Object.freeze([
  Object.freeze({
    id: 'hierophant-dawn-archon',
    rank: '星穹圣坛大司祭',
    motto: '圣坛司祭：历尽深空突围并迎来破晓凯旋，三座星海圣坛与流星礼匣皆为你奏响最高礼赞。',
  }),
  Object.freeze({
    id: 'hierophant-astral-cantor',
    rank: '双月圣域咏星官',
    motto: '圣坛司祭：多次在星潮中点亮圣坛与流星礼匣，狂飙连斩与圣辉祝福已成为你的破阵羽翼。',
  }),
  Object.freeze({
    id: 'hierophant-lantern-acolyte',
    rank: '寻坛聆钟见习官',
    motto: '圣坛司祭：已踏上深空圣坛巡礼之路，靠近发光星盘圣坛驻足充能即可唤醒强力星海赐福。',
  }),
  Object.freeze({
    id: 'hierophant-star-pilgrim',
    rank: '初访圣域巡星客',
    motto: '圣坛司祭：战场上会随机降临星怒、圣辉、聚星圣坛与流星礼匣，善用圣域赐福可轻松逆转战局。',
  }),
]);

/** getSanctuaryHierophantRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSanctuaryHierophantRank({ runs = 0, bestTime = 0, wins = 0, maxCombo = 0 } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const bt = Math.max(0, Number(bestTime) || 0);
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  if (wn >= 1 && (bt >= 300 || mc >= 25)) return SANCTUARY_HIEROPHANT_RANKS[0];
  if (bt >= 150 || mc >= 15 || wn >= 1) return SANCTUARY_HIEROPHANT_RANKS[1];
  if (rn >= 1 || bt >= 30) return SANCTUARY_HIEROPHANT_RANKS[2];
  return SANCTUARY_HIEROPHANT_RANKS[3];
}

// v127.0.0: High-Contrast Starlight Regalia Chronicles, Wave Beacon Benedictions & 4-Tier Starlight Vanguard Ranks
export const HERO_CREST_CHRONICLES = Object.freeze({
  bone: '晨曦战袍志：黎明邮局特意为小骨织就这件暖金太阳披风与星辉光盘，哪怕置身最幽邃的猎户座深空，同伴与九喵也能一眼认出你闪亮的身影。',
  witch: '樱星礼帽志：骨巫将第二章花房寄来的晨樱星砂染入大星帽与流光披肩，明艳樱粉在靛蓝宇宙中宛如盛放的破晓春星。',
  rogue: '蜜橘疾风志：夜骨的兔耳兜帽浸染了破晓第一缕蜜橘朝霞，疾跑与冲刺时留下的暖金星步让暗潮再难遮蔽航标。',
});

/** getHeroCrestChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroCrestChronicle(heroId = 'bone') {
  return HERO_CREST_CHRONICLES[String(heroId || '')] || HERO_CREST_CHRONICLES.bone;
}

export const WAVE_BEACON_BENEDICTIONS = Object.freeze([
  '航标祝祷：第一盏晨金脚环已在星盘点亮，顺着明晰的暖金星步稳扎稳打吧。',
  '航标祝祷：陨石带浮起暖光航标，鲜明赤红预警让每一颗飞翼炸弹都无所遁形。',
  '航标祝祷：提灯守墓人的绯红大氅在深空中清晰显影，留好冲刺即可从容破局。',
  '航标祝祷：海胆星雷亮起醒目金红警示环，拉开距离便能稳稳收割经验星晶。',
  '航标祝祷：星穹圣坛升起贯通天顶的暖金光柱，踏入法阵即可沐浴破晓狂飙。',
  '航标祝祷：腐败骑士披挂绯红重甲现身，你的暖芒披风在弹幕中依旧熠熠夺目。',
  '航标祝祷：流星奇遇礼匣拖着暖金尾迹坠落，拆开丝带即可收获满怀星礼。',
  '航标祝祷：火药桶与掷弹骨巫齐聚外环，借脚下双环聚光灯精准穿梭包围。',
  '航标祝祷：黎明前最浓的夜色已被你的晨曦战袍照亮，稳住护盾迎接终章。',
  '航标祝祷：十波星潮尽头晨光初现，带着耀眼星冕一举敲响破晓凯歌！',
]);

/** getWaveBeaconBenediction：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaveBeaconBenediction(wave = 1) {
  const idx = Math.max(0, Math.min(WAVE_BEACON_BENEDICTIONS.length - 1, Math.floor(Number(wave) || 1) - 1));
  return WAVE_BEACON_BENEDICTIONS[idx];
}

export const STARLIGHT_VANGUARD_RANKS = Object.freeze([
  Object.freeze({
    id: 'vanguard-dawn-luminary',
    rank: '破晓明彩领航大统帅',
    motto: '明彩勋阶：三位暖芒星海同伴尽数集结并跨越十波永夜，你的晨曦战袍已成为整片深空最醒目的破晓灯塔。',
  }),
  Object.freeze({
    id: 'vanguard-beacon-captain',
    rank: '晨曦星环破阵统领',
    motto: '明彩勋阶：身披高辨识暖芒战袍屡破强敌首领，无论星渊如何幽暗，你的聚光航标始终清晰耀眼。',
  }),
  Object.freeze({
    id: 'vanguard-radiant-scout',
    rank: '暖芒踏星巡航卫',
    motto: '明彩勋阶：脚下晨金聚光盘与星步流光已点亮深空航线，在怪潮中进退分明、游刃有余。',
  }),
  Object.freeze({
    id: 'vanguard-sunrise-cadet',
    rank: '初披朝霞守夜生',
    motto: '明彩勋阶：小骨、骨巫与夜骨皆已换上高对比晨曦暖彩新装，在深邃宇宙背景中一眼清晰可辨。',
  }),
]);

/** getStarlightVanguardRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarlightVanguardRank({ unlockedHeroes = 1, wins = 0, bosses = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && bs >= 2) return STARLIGHT_VANGUARD_RANKS[0];
  if (wn >= 1 || bs >= 1 || uh >= 2) return STARLIGHT_VANGUARD_RANKS[1];
  if (rn >= 1) return STARLIGHT_VANGUARD_RANKS[2];
  return STARLIGHT_VANGUARD_RANKS[3];
}

// v128.0.0: Anti-Camouflage Solar-Halo Silhouette Mantras, Shrine Radiance Odes & Champion Ranks
export const HERO_SILHOUETTE_MANTRAS = Object.freeze({
  bone: '净界轮廓箴言：深空苍蓝越静谧，小骨脚下的暗绒隔影盘与晨曦暖金王冠便越灼目，哪怕千骑围拢也绝不与冷色星海混同半分。',
  witch: '净界轮廓箴言：冷银星河退居天幕深处，骨巫的晴空玫瑰尖帽与暖金铃环在暗绒底座衬托下宛若破夜炬火，一举一动皆清晰夺目。',
  rogue: '净界轮廓箴言：冰蓝巨行星与深海星旋静悬远方，夜骨的一袭落日绯红披风与曜金冲刺脉冲如流星裁破夜幕，锋芒分毫毕现。',
});

/** getHeroSilhouetteMantra：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroSilhouetteMantra(heroId = 'bone') {
  return HERO_SILHOUETTE_MANTRAS[heroId] || HERO_SILHOUETTE_MANTRAS.bone;
}

export const SHRINE_RADIANCE_ODES = Object.freeze({
  radiance: '圣坛辉光颂 · 净界晴芒：翠玉圣坛自冷蓝深空升起暖白光柱，驱散周遭迷雾并唤醒守夜者的生命温度。',
  wealth: '圣坛辉光颂 · 星轨丰饶：澄蓝星盘托起灿金铭环，将散落天际的晨星碎芒尽数牵引至守夜者掌心。',
  frenzy: '圣坛辉光颂 · 破晓战意：琥珀曜火自祭坛核心喷薄而出，令每一次挥击都绽开高对比日曜脉冲环。',
});

/** getShrineRadianceOde：根据查询条件与状态安全解析并返回目标数据。 */
export function getShrineRadianceOde(kind = 'radiance') {
  return SHRINE_RADIANCE_ODES[kind] || SHRINE_RADIANCE_ODES.radiance;
}

export const SOLAR_HALO_CHAMPION_RANKS = Object.freeze([
  Object.freeze({
    id: 'solar-halo-sovereign',
    rank: '曜冕净界破夜尊',
    motto: '净界勋阶：深空苍蓝星海与暖曜金冠彻底分明，你已凭暗绒金环与日曜脉冲统治每一场怪潮突围。',
  }),
  Object.freeze({
    id: 'solar-halo-marshal',
    rank: '金轮断影统御使',
    motto: '净界勋阶：冷暖互补星域让英雄轮廓毫厘毕现，每一次冲刺与挥击都在宇宙舞台绽开金色战环。',
  }),
  Object.freeze({
    id: 'solar-halo-vanguard',
    rank: '暖橘巡星突围官',
    motto: '净界勋阶：脚下暗绒隔影盘与象牙金环常驻护航，纵使星云流转也一眼锁定主角身姿。',
  }),
  Object.freeze({
    id: 'solar-halo-sentinel',
    rank: '初燃日曜守夜卫',
    motto: '净界勋阶：宇宙远景已化作纯净冷蓝天幕，守夜英雄披挂暖曜金芒清晰登场。',
  }),
]);

/** getSolarHaloChampionRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSolarHaloChampionRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 80)) return SOLAR_HALO_CHAMPION_RANKS[0];
  if (wn >= 1 || bs >= 1 || mc >= 40) return SOLAR_HALO_CHAMPION_RANKS[1];
  if (uh >= 2 || mc >= 15) return SOLAR_HALO_CHAMPION_RANKS[2];
  return SOLAR_HALO_CHAMPION_RANKS[3];
}

// v129.0.0: StarMew Expedition Diaries, Meteor Pod Surprise Tales & Astral Companion Sovereign Ranks
export const STARMEW_EXPEDITION_DIARIES = Object.freeze({
  bone: '星喵随行手札 · 守卫篇：我把小金铃擦得锃亮，紧跟在小骨的暖金圣冠旁；每次它冲破骨潮，我的小邮包都会抖落一串为你加油的晨星。',
  witch: '星喵随行手札 · 星咏篇：骨巫姐姐帽尖的月牙与我项圈上的星坠同一频率叮当作响，我们在冷蓝星海里画出一道道粉金交织的温暖光弧。',
  rogue: '星喵随行手札 · 疾影篇：夜骨冲刺带起的金色音爆环好快呀！我把胡须迎着星风翘起，替它在深空侧翼盯紧每一颗掉落的流星礼盒。',
});

/** getStarMewExpeditionDiary：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarMewExpeditionDiary(heroId = 'bone', royal = false) {
  const base = STARMEW_EXPEDITION_DIARIES[heroId] || STARMEW_EXPEDITION_DIARIES.bone;
  return royal ? `${base}（皇冠星喵加注：今日头顶金冕正满功率闪耀！）` : base;
}

export const METEOR_POD_SURPRISE_TALES = Object.freeze([
  '流星礼舱奇谭 · 壹：舱盖弹开的瞬间，一封盖着猎户座火漆的暖金谢礼化作漫天经验星砂落入掌心。',
  '流星礼舱奇谭 · 贰：礼盒丝带解开时传出八音盒般的清脆铃音，据说是远方星港工匠为守夜人预留的补给。',
  '流星礼舱奇谭 · 叁：舱内垫着蓬松云绒，裹着一枚尚带恒星余温的草莓翼心，瞬间抚平激战疲惫。',
  '流星礼舱奇谭 · 肆：随礼舱一同坠落的微型星盘在地面投下暗绒金环，为下一轮突围指明安全航道。',
  '流星礼舱奇谭 · 伍：星喵在礼盒旁欢快转圈，从夹层里叼出一枚刻着“再活一局，破晓必至”的纪念金币。',
  '流星礼舱奇谭 · 陆：礼舱尾羽化作双螺旋金粉汇入武器核心，让整片冷蓝星域都听见了黎明的回响。',
]);

/** getMeteorPodSurpriseTale：根据查询条件与状态安全解析并返回目标数据。 */
export function getMeteorPodSurpriseTale(index = 0) {
  const idx = Math.abs(Math.floor(Number(index) || 0)) % METEOR_POD_SURPRISE_TALES.length;
  return METEOR_POD_SURPRISE_TALES[idx];
}

export const ASTRAL_COMPANION_SOVEREIGN_RANKS = Object.freeze([
  Object.freeze({
    id: 'astral-companion-sovereign',
    rank: '星宠同心破晓王',
    motto: '灵伴勋阶：你与星喵的金铃信使邮包已在深空并肩凯旋，双影暖芒所至之处再无孤单夜航。',
  }),
  Object.freeze({
    id: 'astral-companion-envoy',
    rank: '金铃巡天协战使',
    motto: '灵伴勋阶：星喵脚踏暗绒金圈紧随左右，每一次升级欢跃与星弹齐射都默契无间。',
  }),
  Object.freeze({
    id: 'astral-companion-escort',
    rank: '暖爪踏星护航官',
    motto: '灵伴勋阶：星喵已系好珊瑚金铃与迷你星邮包，在冷蓝宇宙背景中与主角交相辉映。',
  }),
  Object.freeze({
    id: 'astral-companion-novice',
    rank: '初结星铃同行生',
    motto: '灵伴勋阶：圆润暖白星喵正摇着星坠尾巴在起点等候，随时准备陪你开启新一局突围。',
  }),
]);

/** getAstralCompanionSovereignRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralCompanionSovereignRank({ runs = 0, wins = 0, bosses = 0, hasStarPass = false } = {}) {
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  if (wn >= 1 && (bs >= 2 || hasStarPass)) return ASTRAL_COMPANION_SOVEREIGN_RANKS[0];
  if (wn >= 1 || bs >= 1 || (rn >= 3 && hasStarPass)) return ASTRAL_COMPANION_SOVEREIGN_RANKS[1];
  if (rn >= 1 || hasStarPass) return ASTRAL_COMPANION_SOVEREIGN_RANKS[2];
  return ASTRAL_COMPANION_SOVEREIGN_RANKS[3];
}

// v130.0.0: Hero Crown Regalia Ballads, Origin Astrolabe Chronicles & Astral Sovereign Crown Ranks
export const HERO_CROWN_REGALIA_BALLADS = Object.freeze({
  bone: '百卅礼冠颂 · 曜星圣额：小骨王冠正前镶上了第 130 枚破晓太阳晶星，在狂热战意激发时环绕周身的日曜星冕如昼日凌空。',
  witch: '百卅礼冠颂 · 璇玑魔女：骨巫转台与战场星环同步焕亮，每次拾取经验倍增棱镜都会在身侧旋起冷暖辉映的双星法阵。',
  rogue: '百卅礼冠颂 · 金肩疾影：夜骨双肩新佩黄铜追风肩章与晨星徽钉，纵横原点星盘时如一道赤金闪电划破苍蓝天幕。',
});

/** getHeroCrownRegaliaBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeroCrownRegaliaBallad(heroId = 'bone') {
  return HERO_CROWN_REGALIA_BALLADS[heroId] || HERO_CROWN_REGALIA_BALLADS.bone;
}

export const ORIGIN_ASTROLABE_CHRONICLES = Object.freeze({
  standard: '原点星盘铭记 · 星海突围：世界坐标（0, 0）脚下的冷蓝星盘罗盘静静旋转，为五分钟破晓守卫战标定永不迷航的中心灯塔。',
  endless: '原点星盘铭记 · 无尽星潮：无论走位远航至第几重深空扇区，原点罗盘的冰青刻度始终见证着你不断刷新的生存极限。',
  daily: '原点星盘铭记 · 每日试炼：今日同一枚星盘刻度向所有挑战者敞开，唯凭走位与连击星冕镌刻最高荣光。',
});

/** getOriginAstrolabeChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getOriginAstrolabeChronicle(mode = 'standard') {
  return ORIGIN_ASTROLABE_CHRONICLES[mode] || ORIGIN_ASTROLABE_CHRONICLES.standard;
}

export const ASTRAL_SOVEREIGN_CROWN_RANKS = Object.freeze([
  Object.freeze({
    id: 'astral-crown-emperor',
    rank: '百卅曜冕星海尊',
    motto: '百卅勋阶：三英雄礼冠肩徽、狂热太阳星冕与冷蓝原点星盘交相辉映，你已在第 130 卷星海史诗中加冕封神。',
  }),
  Object.freeze({
    id: 'astral-crown-marshal',
    rank: '金徽破浪巡天帅',
    motto: '百卅勋阶：连击星冕与倍增星轨环绕周身，哪怕置身汹涌怪潮亦如灯塔般清晰夺目。',
  }),
  Object.freeze({
    id: 'astral-crown-captain',
    rank: '星盘执炬突围使',
    motto: '百卅勋阶：脚踏原点罗盘与暗绒金环，每一颗稀有经验星与翼心都在深空中熠熠生辉。',
  }),
  Object.freeze({
    id: 'astral-crown-guard',
    rank: '初佩金徽守夜官',
    motto: '百卅勋阶：守夜英雄已佩戴百卅纪念晨星礼徽，随时准备在澄澈苍蓝星海中突围凯旋。',
  }),
]);

/** getAstralSovereignCrownRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getAstralSovereignCrownRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 90)) return ASTRAL_SOVEREIGN_CROWN_RANKS[0];
  if (wn >= 1 || bs >= 1 || mc >= 45) return ASTRAL_SOVEREIGN_CROWN_RANKS[1];
  if (uh >= 2 || rn >= 1 || mc >= 15) return ASTRAL_SOVEREIGN_CROWN_RANKS[2];
  return ASTRAL_SOVEREIGN_CROWN_RANKS[3];
}

// v131.0.0: Star-Orbit Arsenal Hymns, Bestiary Pedestal Notes & Celestial Navigator Ranks
export const STAR_ORBIT_ARSENAL_HYMNS = Object.freeze({
  bone: '星轨秘武颂 · 圣冠飞星：小骨与星喵发射的每颗星弹都拖曳着暖金尾芒，在冷蓝原点四方星针的指引下织成密不透风的守护天网。',
  witch: '星轨秘武颂 · 双翼星扣：骨巫帽檐新增暖金双翼星扣，施法时环绕周身的秘法星轮与星喵心形飞弹同频共鸣，光华夺目。',
  rogue: '星轨秘武颂 · 破风双星：夜骨踏过原点四方冰青罗盘针，高速星刃与星喵追击弹交错成金白流星雨，瞬息肃清夜幕强敌。',
});

/** getStarOrbitArsenalHymn：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarOrbitArsenalHymn(heroId = 'bone') {
  return STAR_ORBIT_ARSENAL_HYMNS[heroId] || STAR_ORBIT_ARSENAL_HYMNS.bone;
}

export const BESTIARY_PEDESTAL_NOTES = Object.freeze({
  ghost: '图鉴转台志 · 游魂：暗曜底座衬托出半透明幽影轮廓，走位拉扯即可轻松化解包抄。',
  bat: '图鉴转台志 · 星蝠：高速扑翼在绯红底座上格外醒目，优先用范围星环拦截群袭。',
  skeleton: '图鉴转台志 · 骨兵：阵列推进节奏分明，利用穿透飞弹可一举贯穿整列。',
  mage: '图鉴转台志 · 星术骷髅：蓄力时脚下泛起绯红预警光圈，横向微移即可避开弹道。',
  charger: '图鉴转台志 · 蛮骨冲锋者：冲刺前绯红底环急促闪烁，借冲刺无敌帧反身收割最为畅快。',
  bomber: '图鉴转台志 · 爆裂骨球：引信微光在冷蓝天幕下一目了然，保持距离引爆还可顺势清场。',
  shield: '图鉴转台志 · 重盾骨卫：正面骨盾厚重，配合环绕秘武与闪电链从侧翼瓦解防线。',
  boss: '图鉴转台志 · 炸弹骨王：三阶段王冠与巨型绯红预警环威压十足，紧盯蓄力光圈即可无伤周旋。',
});

/** getBestiaryPedestalNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getBestiaryPedestalNote(enemyId = 'ghost') {
  return BESTIARY_PEDESTAL_NOTES[enemyId] || BESTIARY_PEDESTAL_NOTES.ghost;
}

export const CELESTIAL_NAVIGATOR_RANKS = Object.freeze([
  Object.freeze({
    id: 'celestial-navigator-grandmaster',
    rank: '璇玑星轨大领航',
    motto: '领航勋阶：原点四方星针、秘武流光与八大图鉴暗曜转台尽数洞悉，整片星海皆在你的罗盘掌控之中。',
  }),
  Object.freeze({
    id: 'celestial-navigator-commander',
    rank: '金翼执盘破阵使',
    motto: '领航勋阶：英雄礼扣与星喵追星飞弹交相呼应，每一次走位转向都精准切入怪潮破绽。',
  }),
  Object.freeze({
    id: 'celestial-navigator-scout',
    rank: '四方罗盘巡星官',
    motto: '领航勋阶：世界中心四向冰青星针清晰标定航向，令快节奏突围进退自如。',
  }),
  Object.freeze({
    id: 'celestial-navigator-cadet',
    rank: '初识星针守夜生',
    motto: '领航勋阶：原点星盘四方刻度与全图鉴暗曜底座已就绪，助你从容洞察每一类来袭强敌。',
  }),
]);

/** getCelestialNavigatorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCelestialNavigatorRank({ unlockedHeroes = 1, wins = 0, bosses = 0, kills = 0, runs = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  const rn = Math.max(0, Math.floor(Number(runs) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || kl >= 500)) return CELESTIAL_NAVIGATOR_RANKS[0];
  if (wn >= 1 || bs >= 1 || kl >= 200) return CELESTIAL_NAVIGATOR_RANKS[1];
  if (rn >= 1 || kl >= 30) return CELESTIAL_NAVIGATOR_RANKS[2];
  return CELESTIAL_NAVIGATOR_RANKS[3];
}

// v132.0.0: Thunder-Arc Ballads, Boss Duel Ring Decrees & Storm-Starlight Marshal Ranks
export const THUNDER_ARC_BALLADS = Object.freeze({
  bone: '星弧雷鸣曲 · 金带圣卫：小骨束紧星金腰扣与前额圣星，每道落雷都在怪潮脚下炸开暖白星盘，在冷蓝宇宙间声势惊天。',
  witch: '星弧雷鸣曲 · 星电咏叹：骨巫金翼帽扣与腰间晨星遥相呼应，连锁星弧在敌阵间跳跃成璀璨金银琴弦。',
  rogue: '星弧雷鸣曲 · 绯环破阵：当炸弹骨王展开绯红决战星圈，夜骨束紧金星腰带穿梭雷光，于毫厘之间一击定乾坤。',
});

/** getThunderArcBallad：根据查询条件与状态安全解析并返回目标数据。 */
export function getThunderArcBallad(heroId = 'bone') {
  return THUNDER_ARC_BALLADS[heroId] || THUNDER_ARC_BALLADS.bone;
}

export const BOSS_DUEL_RING_DECREES = Object.freeze({
  1: '决战星圈敕令 · 初临：暗曜衬底托起绯红决战外环，标定炸弹骨王第一重试炼疆界。',
  2: '决战星圈敕令 · 狂澜：绯红星环随骨王怒火加速流转，唯有借冲刺与雷弧方能撕裂重围。',
  3: '决战星圈敕令 · 破晓：终极决战星圈与英雄暖金光环正面对撞，击败骨王即可迎来星海晨曦！',
});

/** getBossDuelRingDecree：根据查询条件与状态安全解析并返回目标数据。 */
export function getBossDuelRingDecree(stage = 1) {
  const st = Math.max(1, Math.min(3, Math.floor(Number(stage) || 1)));
  return BOSS_DUEL_RING_DECREES[st];
}

export const STORM_STARLIGHT_MARSHAL_RANKS = Object.freeze([
  Object.freeze({
    id: 'storm-marshal-supreme',
    rank: '雷弧耀世大元帅',
    motto: '雷鸣勋阶：英雄星金腰扣、落雷星盘波纹与首领绯红决战圈尽收眼底，你已执掌深空最强雷霆攻势。',
  }),
  Object.freeze({
    id: 'storm-marshal-commander',
    rank: '金带破军统御官',
    motto: '雷鸣勋阶：稀有金星与雷弧星爆在暗绒底垫映衬下颗颗分明，助你在首领决战圈内从容制胜。',
  }),
  Object.freeze({
    id: 'storm-marshal-vanguard',
    rank: '星环决战突击使',
    motto: '雷鸣勋阶：腰间晨星徽扣熠熠闪耀，每一次闪电链轰鸣都荡清前方星路。',
  }),
  Object.freeze({
    id: 'storm-marshal-guard',
    rank: '初束金带守夜卫',
    motto: '雷鸣勋阶：三英雄皆已束好星金腰带与晨星腰扣，精神抖擞迎战每一波星潮。',
  }),
]);

/** getStormStarlightMarshalRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStormStarlightMarshalRank({ unlockedHeroes = 1, wins = 0, bosses = 0, maxCombo = 0, kills = 0 } = {}) {
  const uh = Math.max(1, Math.floor(Number(unlockedHeroes) || 1));
  const wn = Math.max(0, Math.floor(Number(wins) || 0));
  const bs = Math.max(0, Math.floor(Number(bosses) || 0));
  const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
  const kl = Math.max(0, Math.floor(Number(kills) || 0));
  if (uh >= 3 && wn >= 1 && (bs >= 2 || mc >= 90)) return STORM_STARLIGHT_MARSHAL_RANKS[0];
  if (wn >= 1 || bs >= 1 || kl >= 220) return STORM_STARLIGHT_MARSHAL_RANKS[1];
  if (uh >= 2 || mc >= 20 || kl >= 35) return STORM_STARLIGHT_MARSHAL_RANKS[2];
  return STORM_STARLIGHT_MARSHAL_RANKS[3];
}






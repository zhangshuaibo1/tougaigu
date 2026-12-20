// 两个游戏共享的商品目录、日常补给和存档账本。
import { SAVE_KEY, validateSave as validateSurvivorSave, loadSave as loadSurvivorSave } from './content.js';
import { REWARD_SAVE_KEY, loadRewardSave } from './play-rewards.js';
import { composeWalletWrite, PAYMENT_ORDER_NO, projectWallet, readPaidProjection, recordPaidDelivery, rememberWalletWrite } from './paid-delivery.js';

export const COMMERCE_SAVE_KEY = 'tougaigu.commerce.v1';
const WALLET_LIMIT = 100_000_000;
const REWARD_STACK_LIMIT = 9999;
const TACTICAL_STACK_LIMIT = 999;
const MAX_ORDERS = 50;
export { PAYMENT_ORDER_NO };

export const JIUMIAO_MERCHANT = Object.freeze({ companyName: '上海九喵科技有限公司' });

export const SURVIVOR_TACTICAL_ITEMS = Object.freeze([
  {
    id: 'revive_ankh',
    name: '不灭星魂章',
    badge: '自动复活',
    keyHint: '被动',
    icon: '♛',
    color: '#ffd86b',
    bonePrice: 120,
    stardustPrice: 15,
    desc: '冒险与无尽模式受到致命伤害时自动触发：原地满血复活、震退并清除敌方弹幕，赋予 2.5 秒星辉无敌。',
  },
  {
    id: 'star_magnet',
    name: '超维星吸仪',
    badge: '全图聚星',
    keyHint: 'Q',
    icon: '∩',
    color: '#7ee0ff',
    bonePrice: 65,
    stardustPrice: 8,
    desc: '战场内立即牵引全屏金色经验星与草莓爱心，并使接下来 15 秒获得的经验提高 35%。',
  },
  {
    id: 'cosmic_nova',
    name: '星云清屏弹',
    badge: '超新星爆发',
    keyHint: 'E',
    icon: '✹',
    color: '#ff85a2',
    bonePrice: 90,
    stardustPrice: 12,
    desc: '释放璀璨星海冲击波，瞬间清空全场骷髅与炸弹弹幕，并对视野内全部怪物造成高额星辰伤害。',
  },
  {
    id: 'aegis_tonic',
    name: '星辉圣盾饮',
    badge: '回血圣盾',
    keyHint: 'R',
    icon: '⬡',
    color: '#a8d4ff',
    bonePrice: 75,
    stardustPrice: 10,
    desc: '立即恢复 60% 最大生命值，并张开可额外抵挡 2 次伤害的星辉晶盾。',
  },
]);

export const COMMERCE_PRODUCTS = Object.freeze([
  {
    id: 'starter_pack_6',
    category: 'bundle',
    name: '星海启航首充礼',
    subtitle: '解锁新角色 + 双游戏开荒护航',
    amountFen: 600,
    priceLabel: '¥6',
    tag: '超值首充 · 限购1次',
    accent: '#ffd86b',
    onceOnly: true,
    firstDouble: false,
    grants: Object.freeze({
      bones: 360,
      stardust: 45,
      survivorItems: Object.freeze({ revive_ankh: 2, cosmic_nova: 1, star_magnet: 1 }),
      dreamItems: Object.freeze({ glow_candy: 2, star_compass: 1 }),
    }),
  },
  {
    id: 'dual_pass_18',
    category: 'bundle',
    name: '双界星旅通行礼盒',
    subtitle: '快乐biubiubiu + 掀头盖骨双端补给',
    amountFen: 1800,
    priceLabel: '¥18',
    tag: '双端热销',
    accent: '#a8d4ff',
    onceOnly: false,
    firstDouble: false,
    grants: Object.freeze({
      bones: 980,
      stardust: 130,
      survivorItems: Object.freeze({ revive_ankh: 3, cosmic_nova: 3, aegis_tonic: 2 }),
      dreamItems: Object.freeze({ glow_candy: 3, star_compass: 2, feather_charm: 2 }),
    }),
  },
  {
    id: 'workshop_master_30',
    category: 'bundle',
    name: '骨骼工坊进阶战备箱',
    subtitle: '海量骨片直冲永久技能满级',
    amountFen: 3000,
    priceLabel: '¥30',
    tag: '技能飞升',
    accent: '#ff9e7d',
    onceOnly: false,
    firstDouble: false,
    grants: Object.freeze({
      bones: 1880,
      stardust: 220,
      survivorItems: Object.freeze({ revive_ankh: 5, star_magnet: 4, cosmic_nova: 4, aegis_tonic: 4 }),
      dreamItems: Object.freeze({ glow_candy: 4, star_compass: 3, feather_charm: 3 }),
    }),
  },
  {
    id: 'supreme_9mew_68',
    category: 'bundle',
    name: '九喵至尊星海典藏箱',
    subtitle: '全角色全工坊毕业级豪华补给',
    amountFen: 6800,
    priceLabel: '¥68',
    tag: '至尊典藏',
    accent: '#c8b0ff',
    onceOnly: false,
    firstDouble: false,
    grants: Object.freeze({
      bones: 4800,
      stardust: 580,
      survivorItems: Object.freeze({ revive_ankh: 8, star_magnet: 8, cosmic_nova: 8, aegis_tonic: 8 }),
      dreamItems: Object.freeze({ glow_candy: 6, star_compass: 6, feather_charm: 6 }),
    }),
  },
  {
    id: 'bones_pack_6',
    category: 'bones',
    name: '碎星骨片补给袋',
    subtitle: '用于骨骼工坊强化与角色唤醒',
    amountFen: 600,
    priceLabel: '¥6',
    tag: '首充双倍骨片',
    accent: '#f5b971',
    onceOnly: false,
    firstDouble: true,
    grants: Object.freeze({
      bones: 300,
      stardust: 0,
      survivorItems: Object.freeze({}),
      dreamItems: Object.freeze({}),
    }),
  },
  {
    id: 'bones_pack_18',
    category: 'bones',
    name: '璀璨骨片战匣',
    subtitle: '附赠超维星吸仪，快速拉满永久天赋',
    amountFen: 1800,
    priceLabel: '¥18',
    tag: '首充双倍骨片',
    accent: '#ff9a76',
    onceOnly: false,
    firstDouble: true,
    grants: Object.freeze({
      bones: 1050,
      stardust: 0,
      survivorItems: Object.freeze({ star_magnet: 1 }),
      dreamItems: Object.freeze({}),
    }),
  },
  {
    id: 'stardust_pack_6',
    category: 'stardust',
    name: '黎明邮局星砂袋',
    subtitle: '兑换灵光糖、寻星罗盘与轻羽护符',
    amountFen: 600,
    priceLabel: '¥6',
    tag: '首充双倍星砂',
    accent: '#8cd8ff',
    onceOnly: false,
    firstDouble: true,
    grants: Object.freeze({
      bones: 0,
      stardust: 60,
      survivorItems: Object.freeze({}),
      dreamItems: Object.freeze({ glow_candy: 1 }),
    }),
  },
  {
    id: 'stardust_pack_18',
    category: 'stardust',
    name: '银河信使星砂匣',
    subtitle: '双游戏通用星砂 + 解谜三件套礼赠',
    amountFen: 1800,
    priceLabel: '¥18',
    tag: '首充双倍星砂',
    accent: '#a8d4ff',
    onceOnly: false,
    firstDouble: true,
    grants: Object.freeze({
      bones: 0,
      stardust: 200,
      survivorItems: Object.freeze({}),
      dreamItems: Object.freeze({ glow_candy: 2, star_compass: 2, feather_charm: 2 }),
    }),
  },
]);

export const DAILY_SUPPLY_CYCLE = Object.freeze([
  { day: 1, title: 'D1 · 启明星露', grants: Object.freeze({ bones: 50, stardust: 8, survivorItems: Object.freeze({}), dreamItems: Object.freeze({}) }) },
  { day: 2, title: 'D2 · 甜梦微光', grants: Object.freeze({ bones: 65, stardust: 10, survivorItems: Object.freeze({}), dreamItems: Object.freeze({ glow_candy: 1 }) }) },
  { day: 3, title: 'D3 · 双星连签礼', milestone: true, grants: Object.freeze({ bones: 95, stardust: 15, survivorItems: Object.freeze({ star_magnet: 1 }), dreamItems: Object.freeze({ star_compass: 1 }) }) },
  { day: 4, title: 'D4 · 星辉护航', grants: Object.freeze({ bones: 80, stardust: 12, survivorItems: Object.freeze({ aegis_tonic: 1 }), dreamItems: Object.freeze({}) }) },
  { day: 5, title: 'D5 · 银河信风', grants: Object.freeze({ bones: 110, stardust: 18, survivorItems: Object.freeze({ cosmic_nova: 1 }), dreamItems: Object.freeze({ feather_charm: 1 }) }) },
  { day: 6, title: 'D6 · 黎明糖匣', grants: Object.freeze({ bones: 130, stardust: 22, survivorItems: Object.freeze({}), dreamItems: Object.freeze({ glow_candy: 2 }) }) },
  { day: 7, title: 'D7 · 星海满签周礼', milestone: true, grants: Object.freeze({ bones: 220, stardust: 36, survivorItems: Object.freeze({ revive_ankh: 1 }), dreamItems: Object.freeze({ star_compass: 1, feather_charm: 1 }) }) },
]);

export const VIP_MILESTONES = Object.freeze([
  {
    id: 'vip_6',
    thresholdFen: 600,
    badge: 'Lv.1 星海旅人',
    title: '累充 ¥6 回馈礼',
    grants: Object.freeze({
      bones: 180,
      stardust: 25,
      survivorItems: Object.freeze({ star_magnet: 1 }),
      dreamItems: Object.freeze({ glow_candy: 1 }),
    }),
  },
  {
    id: 'vip_30',
    thresholdFen: 3000,
    badge: 'Lv.2 星穹舰长',
    title: '累充 ¥30 回馈礼',
    grants: Object.freeze({
      bones: 680,
      stardust: 90,
      survivorItems: Object.freeze({ revive_ankh: 1, cosmic_nova: 2 }),
      dreamItems: Object.freeze({ star_compass: 2, feather_charm: 1 }),
    }),
  },
  {
    id: 'vip_98',
    thresholdFen: 9800,
    badge: 'Lv.3 九喵星主',
    title: '累充 ¥98 回馈礼',
    grants: Object.freeze({
      bones: 2200,
      stardust: 280,
      survivorItems: Object.freeze({ revive_ankh: 3, cosmic_nova: 3, aegis_tonic: 3 }),
      dreamItems: Object.freeze({ glow_candy: 3, star_compass: 3, feather_charm: 3 }),
    }),
  },
]);

export const STAR_PASS_SPEC = Object.freeze({
  id: 'star_pass_28',
  category: 'pass',
  name: '九喵星旅 30日通行月卡',
  subtitle: '立得海量双币 + 连续30天每日领津贴 + 解锁皇家金冠九喵星宠外观',
  amountFen: 2800,
  priceLabel: '¥28',
  durationDays: 30,
  maxStackDays: 365,
  tag: '30日尊享月卡 · 超6倍返利',
  accent: '#ffd86b',
  onceOnly: false,
  firstDouble: false,
  grants: Object.freeze({
    bones: 1680,
    stardust: 200,
    survivorItems: Object.freeze({ revive_ankh: 2 }),
    dreamItems: Object.freeze({ glow_candy: 2 }),
  }),
  dailyGrants: Object.freeze({
    bones: 120,
    stardust: 18,
    survivorItems: Object.freeze({ star_magnet: 1 }),
    dreamItems: Object.freeze({ glow_candy: 1 }),
  }),
});

const PRODUCT_BY_ID = new Map([...COMMERCE_PRODUCTS, STAR_PASS_SPEC].map(p => [p.id, p]));
const TACTICAL_BY_ID = new Map(SURVIVOR_TACTICAL_ITEMS.map(i => [i.id, i]));
const COMMERCE_WALLET = SURVIVOR_TACTICAL_ITEMS.map(item => [item.id, 'survivorItems', TACTICAL_STACK_LIMIT]);
const VIP_BY_ID = new Map(VIP_MILESTONES.map(v => [v.id, v]));
const LEGACY_CHANNELS = new Set(['wechat_native', 'wechat_virtual', 'bank_transfer']);
const DREAM_ITEM_NAMES = Object.freeze({
  glow_candy: '灵光糖',
  star_compass: '寻星罗盘',
  feather_charm: '轻羽护符',
});

// 判断输入对象是否直接定义了某个存档字段。
const own = (obj, key) => obj !== null && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key);
// 拒绝把数组或空值当作存档对象。
const isRecord = val => val !== null && typeof val === 'object' && !Array.isArray(val);
// 清理游戏数量并限制在所属库存的范围内。
const boundedInt = (val, max, fallback = 0) =>
  Number.isFinite(Number(val)) ? Math.max(0, Math.min(max, Math.floor(Number(val)))) : fallback;

// 通过商品标识读取两端共用的目录条目。
export function getCommerceProduct(productId) {
  return PRODUCT_BY_ID.get(productId) || null;
}

// 通过标识读取生存模式的战术道具定义。
export function getSurvivorTacticalItem(itemId) {
  return TACTICAL_BY_ID.get(itemId) || null;
}

// 把整数分格式化为人民币元，整元不显示小数。
export function formatYuan(amountFen) {
  const fen = boundedInt(amountFen, 100_000_000);
  return fen % 100 === 0 ? `¥${fen / 100}` : `¥${(fen / 100).toFixed(2)}`;
}

// 生成 UTC 日期键，供签到和月卡计日规则共用。
export function getCommerceDateKey(now = new Date()) {
  if (typeof now === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(now)) return now;
  const d = now instanceof Date && Number.isFinite(now.getTime()) ? now : new Date();
  return d.toISOString().slice(0, 10);
}

// 比较两个日期键是否为相邻的 UTC 自然日。
function isYesterdayKey(prevKey, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(prevKey) || !/^\d{4}-\d{2}-\d{2}$/.test(todayKey)) return false;
  const prevMs = Date.parse(`${prevKey}T00:00:00Z`);
  const todayMs = Date.parse(`${todayKey}T00:00:00Z`);
  return Number.isFinite(prevMs) && Number.isFinite(todayMs) && Math.round((todayMs - prevMs) / 86_400_000) === 1;
}

// 新存档的充值状态只记录已由支付服务核销并交付的订单。
export function createCommerceSave() {
  return {
    version: 2,
    totalPaidFen: 0,
    firstBonusClaimed: [],
    lastDailyClaim: '',
    dailyStreak: 0,
    starPassUntil: '',
    lastStarPassClaim: '',
    claimedVipTiers: [],
    survivorItems: {
      revive_ankh: 0,
      star_magnet: 0,
      cosmic_nova: 0,
      aegis_tonic: 0,
    },
    lastPaymentOrder: '',
    legacyPayments: null,
  };
}

// 将奖励输入限制为正式道具和允许的货币数量。
function sanitizeGrants(raw) {
  const g = isRecord(raw) ? raw : {};
  const sItems = isRecord(g.survivorItems) ? g.survivorItems : {};
  const dItems = isRecord(g.dreamItems) ? g.dreamItems : {};
  const cleanSurvivor = {};
  for (const item of SURVIVOR_TACTICAL_ITEMS) {
    if (own(sItems, item.id) && boundedInt(sItems[item.id], TACTICAL_STACK_LIMIT) > 0) {
      cleanSurvivor[item.id] = boundedInt(sItems[item.id], TACTICAL_STACK_LIMIT);
    }
  }
  const cleanDream = {};
  for (const id of Object.keys(DREAM_ITEM_NAMES)) {
    if (own(dItems, id) && boundedInt(dItems[id], REWARD_STACK_LIMIT) > 0) {
      cleanDream[id] = boundedInt(dItems[id], REWARD_STACK_LIMIT);
    }
  }
  return {
    bones: boundedInt(g.bones, WALLET_LIMIT),
    stardust: boundedInt(g.stardust, REWARD_STACK_LIMIT),
    survivorItems: cleanSurvivor,
    dreamItems: cleanDream,
  };
}

// 把允许的奖励写入指定存档对象，持久化由调用者负责。
function applyGrantsToSaves({ commerceSave, survivorSave, rewardSave, grants }) {
  const clean = sanitizeGrants(grants);
  if (commerceSave && isRecord(commerceSave.survivorItems)) {
    for (const [id, count] of Object.entries(clean.survivorItems)) {
      if (TACTICAL_BY_ID.has(id)) {
        commerceSave.survivorItems[id] = Math.min(TACTICAL_STACK_LIMIT, boundedInt(commerceSave.survivorItems[id], TACTICAL_STACK_LIMIT) + count);
      }
    }
  }
  if (survivorSave && typeof survivorSave === 'object' && clean.bones > 0) {
    survivorSave.bones = Math.min(WALLET_LIMIT, boundedInt(survivorSave.bones, WALLET_LIMIT) + clean.bones);
  }
  if (rewardSave && typeof rewardSave === 'object') {
    if (clean.stardust > 0) {
      rewardSave.stardust = Math.min(REWARD_STACK_LIMIT, boundedInt(rewardSave.stardust, REWARD_STACK_LIMIT) + clean.stardust);
    }
    if (isRecord(rewardSave.inventory)) {
      for (const [id, count] of Object.entries(clean.dreamItems)) {
        if (own(DREAM_ITEM_NAMES, id)) {
          rewardSave.inventory[id] = Math.min(REWARD_STACK_LIMIT, boundedInt(rewardSave.inventory[id], REWARD_STACK_LIMIT) + count);
        }
      }
    }
  }
  return clean;
}

// 检查付费商品是否能完整装入各存档，已完成的存档可以省略。
export function canFitCommerceGrants({ commerceSave, survivorSave, rewardSave }, grants) {
  if (!grants) return false;
  if (survivorSave && survivorSave.bones + grants.bones > WALLET_LIMIT) return false;
  if (rewardSave && rewardSave.stardust + grants.stardust > REWARD_STACK_LIMIT) return false;
  if (rewardSave && Object.entries(grants.dreamItems).some(([id, count]) => rewardSave.inventory[id] + count > REWARD_STACK_LIMIT)) return false;
  return !commerceSave || Object.entries(grants.survivorItems)
    .every(([id, count]) => commerceSave.survivorItems[id] + count <= TACTICAL_STACK_LIMIT);
}

// 保留旧本机订单的原有业务字段，历史记录不参加新订单的核销或交付。
function sanitizeLegacyOrder(raw) {
  if (!isRecord(raw) || typeof raw.orderNo !== 'string' || !/^JM\d{14}[A-Z0-9]{4,10}$/.test(raw.orderNo)) return null;
  if (!PRODUCT_BY_ID.has(raw.productId) || !LEGACY_CHANNELS.has(raw.channel)) return null;
  const status = ['pending', 'paid', 'closed'].includes(raw.status) ? raw.status : 'pending';
  const createdAt = typeof raw.createdAt === 'string' && Number.isFinite(Date.parse(raw.createdAt))
    ? new Date(raw.createdAt).toISOString()
    : null;
  const paidAt = status === 'paid' && typeof raw.paidAt === 'string' && Number.isFinite(Date.parse(raw.paidAt))
    ? new Date(raw.paidAt).toISOString()
    : null;
  return {
    orderNo: raw.orderNo,
    productId: raw.productId,
    productName: typeof raw.productName === 'string' ? raw.productName.slice(0, 48) : PRODUCT_BY_ID.get(raw.productId).name,
    amountFen: Number.isInteger(raw.amountFen) && raw.amountFen >= 0 ? raw.amountFen : null,
    channel: raw.channel,
    status,
    createdAt,
    paidAt,
    txRef: typeof raw.txRef === 'string' ? raw.txRef.slice(0, 64) : '',
    codeUrl: typeof raw.codeUrl === 'string' ? raw.codeUrl.slice(0, 256) : '',
    granted: sanitizeGrants(raw.granted),
  };
}

// 将旧版本地充值状态归档，并保留游戏道具及每日免费补给进度。
function legacyPaymentHistory(raw) {
  if (!isRecord(raw)) return null;
  const orders = [];
  const seen = new Set();
  for (const row of Array.isArray(raw.orders) ? raw.orders : []) {
    const order = sanitizeLegacyOrder(row);
    if (!order || seen.has(order.orderNo)) continue;
    seen.add(order.orderNo);
    orders.push(order);
    if (orders.length >= MAX_ORDERS) break;
  }
  const totalPaidFen = boundedInt(raw.totalPaidFen, 100_000_000);
  const firstBonusClaimed = idsFrom(raw.firstBonusClaimed, PRODUCT_BY_ID);
  const claimedVipTiers = idsFrom(raw.claimedVipTiers, VIP_BY_ID);
  const starPassUntil = dateField(raw.starPassUntil);
  const lastStarPassClaim = dateField(raw.lastStarPassClaim);
  return orders.length || totalPaidFen || firstBonusClaimed.length || claimedVipTiers.length || starPassUntil || lastStarPassClaim
    ? { orders, totalPaidFen, firstBonusClaimed, claimedVipTiers, starPassUntil, lastStarPassClaim }
    : null;
}

// 只保留当前目录内的唯一商品或权益标识。
function idsFrom(raw, allowed) {
  return Array.isArray(raw) ? [...new Set(raw.filter(id => allowed.has(id)))] : [];
}

// 读取存档中明确记录的日期键，缺失的历史日期保留为空。
function dateField(raw) {
  return typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '';
}

// 分开旧版本机记录和新版已交付订单状态，阻止旧版订单影响新充值。
export function validateCommerceSave(raw) {
  const clean = createCommerceSave();
  if (!isRecord(raw) || ![1, 2].includes(raw.version)) return clean;
  clean.legacyPayments = legacyPaymentHistory(raw.version === 1 ? raw : raw.legacyPayments);
  if (raw.version === 2 && PAYMENT_ORDER_NO.test(raw.lastPaymentOrder ?? '')) {
    clean.lastPaymentOrder = raw.lastPaymentOrder;
    clean.totalPaidFen = boundedInt(raw.totalPaidFen, Number.MAX_SAFE_INTEGER);
    clean.firstBonusClaimed = idsFrom(raw.firstBonusClaimed, PRODUCT_BY_ID);
    clean.starPassUntil = dateField(raw.starPassUntil);
  }
  if (raw.version === 2) {
    clean.lastStarPassClaim = dateField(raw.lastStarPassClaim);
    clean.claimedVipTiers = idsFrom(raw.claimedVipTiers, VIP_BY_ID);
  }
  clean.lastDailyClaim = dateField(raw.lastDailyClaim);
  clean.dailyStreak = boundedInt(raw.dailyStreak, 9999);
  if (isRecord(raw.survivorItems)) {
    for (const item of SURVIVOR_TACTICAL_ITEMS) {
      if (own(raw.survivorItems, item.id)) {
        clean.survivorItems[item.id] = boundedInt(raw.survivorItems[item.id], TACTICAL_STACK_LIMIT);
      }
    }
  }
  return clean;
}

// 解析显式传入的存档介质，浏览器拒绝存储访问时返回空值。
const resolveStorage = storage => {
  try { return storage === undefined ? globalThis.localStorage : storage; } catch { return null; }
};

// 加载商城进度和不可由普通商城写回覆盖的已交付权益。
export function loadCommerceSave(storage) {
  try {
    const target = resolveStorage(storage);
    const text = target?.getItem(COMMERCE_SAVE_KEY);
    const raw = text && text.length <= 256_000 ? JSON.parse(text) : null;
    const save = projectWallet(validateCommerceSave(raw), [1, 2].includes(raw?.version) ? raw : null, target, COMMERCE_WALLET);
    const paid = readPaidProjection(target);
    if (paid.revision) {
      save.lastPaymentOrder = paid.lastOrder;
      save.totalPaidFen += paid.totalPaidFen;
      save.firstBonusClaimed = idsFrom([...save.firstBonusClaimed, ...paid.firstBonusClaimed], PRODUCT_BY_ID);
      if (paid.starPassUntil > save.starPassUntil) save.starPassUntil = paid.starPassUntil;
    }
    return save;
  } catch {
    return createCommerceSave();
  }
}

// 只写免费商城状态和道具净变化，旧窗口不能写入已交付金额、月卡或首充账。
export function persistCommerceSave(save, storage) {
  try {
    const target = resolveStorage(storage);
    if (!target || typeof target.setItem !== 'function') return false;
    const latest = JSON.parse(target.getItem(COMMERCE_SAVE_KEY) ?? 'null');
    const previous = validateCommerceSave(latest);
    const next = composeWalletWrite(save, validateCommerceSave(save), latest, () => previous, target, COMMERCE_WALLET);
    next.lastPaymentOrder = previous.lastPaymentOrder;
    next.totalPaidFen = previous.totalPaidFen;
    next.firstBonusClaimed = previous.firstBonusClaimed;
    next.starPassUntil = previous.starPassUntil;
    next.legacyPayments = previous.legacyPayments ?? next.legacyPayments;
    if (previous.lastDailyClaim > next.lastDailyClaim) {
      next.lastDailyClaim = previous.lastDailyClaim;
      next.dailyStreak = previous.dailyStreak;
    }
    if (previous.lastStarPassClaim > next.lastStarPassClaim) next.lastStarPassClaim = previous.lastStarPassClaim;
    next.claimedVipTiers = idsFrom([...previous.claimedVipTiers, ...next.claimedVipTiers], VIP_BY_ID);
    target.setItem(COMMERCE_SAVE_KEY, JSON.stringify(next));
    rememberWalletWrite(save, next, COMMERCE_WALLET);
    return true;
  } catch {
    return false;
  }
}

// 根据商品和已核实的首充记录计算付费套餐权益。
export function computeProductGrants(commerceSave, productId) {
  const product = PRODUCT_BY_ID.get(productId);
  if (!product) return null;
  const claimed = Array.isArray(commerceSave?.firstBonusClaimed) && commerceSave.firstBonusClaimed.includes(productId);
  if (product.onceOnly && claimed) return null;
  const bonusMultiplier = product.firstDouble && !claimed ? 2 : 1;
  return {
    bones: product.grants.bones * bonusMultiplier,
    stardust: product.grants.stardust * bonusMultiplier,
    survivorItems: { ...product.grants.survivorItems },
    dreamItems: { ...product.grants.dreamItems },
    firstBonusApplied: (product.firstDouble || product.onceOnly) && !claimed,
  };
}

// 拼接实际发放的两端货币与道具数量。
export function summarizeGrants(grants) {
  if (!grants) return '';
  const parts = [];
  if (grants.bones > 0) parts.push(`骨片 +${grants.bones.toLocaleString('zh-CN')}`);
  if (grants.stardust > 0) parts.push(`星砂 +${grants.stardust.toLocaleString('zh-CN')}`);
  for (const [id, count] of Object.entries(grants.survivorItems || {})) {
    if (count > 0) parts.push(`${TACTICAL_BY_ID.get(id)?.name || id} ×${count}`);
  }
  for (const [id, count] of Object.entries(grants.dreamItems || {})) {
    if (count > 0) parts.push(`${DREAM_ITEM_NAMES[id] || id} ×${count}`);
  }
  return parts.join(' · ');
}

// 计算免费签到连签、周期档位与当天补给内容。
export function getDailySupplyStatus(commerceSave, now = new Date()) {
  const todayKey = getCommerceDateKey(now);
  const lastKey = typeof commerceSave?.lastDailyClaim === 'string' ? commerceSave.lastDailyClaim : '';
  const curStreak = boundedInt(commerceSave?.dailyStreak, 9999);
  const claimedToday = lastKey === todayKey;
  const nextStreak = claimedToday
    ? Math.max(1, curStreak)
    : (isYesterdayKey(lastKey, todayKey) ? curStreak + 1 : 1);
  const cycleIndex = (nextStreak - 1) % DAILY_SUPPLY_CYCLE.length;
  const currentEntry = DAILY_SUPPLY_CYCLE[cycleIndex];
  return {
    todayKey,
    claimedToday,
    streak: claimedToday ? Math.max(1, curStreak) : curStreak,
    nextStreak,
    cycleDay: cycleIndex + 1,
    entry: currentEntry,
    grants: sanitizeGrants(currentEntry.grants),
  };
}

// 为同一个 UTC 自然日发放最多一次免费补给。
export function claimDailySupply({ commerceSave, survivorSave, rewardSave, now = new Date() } = {}) {
  if (!commerceSave || typeof commerceSave !== 'object') {
    return { ok: false, reason: '补给存档未初始化。' };
  }
  const status = getDailySupplyStatus(commerceSave, now);
  if (status.claimedToday) {
    return { ok: false, alreadyClaimed: true, reason: '今日星海免费签到补给已领取，明天再来吧！' };
  }
  commerceSave.lastDailyClaim = status.todayKey;
  commerceSave.dailyStreak = status.nextStreak;
  const credited = applyGrantsToSaves({
    commerceSave,
    survivorSave,
    rewardSave,
    grants: status.entry.grants,
  });
  return {
    ok: true,
    streak: commerceSave.dailyStreak,
    cycleDay: status.cycleDay,
    title: status.entry.title,
    granted: credited,
    summary: summarizeGrants(credited),
  };
}

// 根据累计核销订单金额计算各档回馈的解锁状态。
export function getVipStatus(commerceSave) {
  const totalPaidFen = boundedInt(commerceSave?.totalPaidFen, 100_000_000);
  const claimedSet = new Set(Array.isArray(commerceSave?.claimedVipTiers) ? commerceSave.claimedVipTiers : []);
  const tiers = VIP_MILESTONES.map(tier => {
    const unlocked = totalPaidFen >= tier.thresholdFen;
    const claimed = claimedSet.has(tier.id);
    return {
      ...tier,
      unlocked,
      claimed,
      claimable: unlocked && !claimed,
      progress: Math.min(1, totalPaidFen / tier.thresholdFen),
    };
  });
  const activeTier = [...tiers].reverse().find(t => t.unlocked) || null;
  const nextTier = tiers.find(t => !t.unlocked) || null;
  return {
    totalPaidFen,
    activeBadge: activeTier ? activeTier.badge : '星海见习邮差',
    nextTier,
    claimableCount: tiers.filter(t => t.claimable).length,
    tiers,
  };
}

// 满足已核销金额条件时领取一次指定档位的回馈。
export function claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId } = {}) {
  const tier = VIP_BY_ID.get(tierId);
  if (!tier || !commerceSave) return { ok: false, reason: '找不到该档星旅累充回馈。' };
  const totalPaidFen = boundedInt(commerceSave.totalPaidFen, 100_000_000);
  if (totalPaidFen < tier.thresholdFen) {
    return { ok: false, reason: `累计充值满 ${formatYuan(tier.thresholdFen)} 即可解锁该回馈礼。` };
  }
  if (!Array.isArray(commerceSave.claimedVipTiers)) commerceSave.claimedVipTiers = [];
  if (commerceSave.claimedVipTiers.includes(tier.id)) {
    return { ok: false, alreadyClaimed: true, reason: '该档星旅回馈礼已领取过啦。' };
  }
  commerceSave.claimedVipTiers.push(tier.id);
  const credited = applyGrantsToSaves({
    commerceSave,
    survivorSave,
    rewardSave,
    grants: tier.grants,
  });
  return {
    ok: true,
    tier,
    granted: credited,
    summary: summarizeGrants(credited),
  };
}

// 根据服务端交付的有效期计算月卡余额天数及当日领取状态。
export function getStarPassStatus(commerceSave, now = new Date()) {
  const todayKey = getCommerceDateKey(now);
  const untilKey = typeof commerceSave?.starPassUntil === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(commerceSave.starPassUntil)
    ? commerceSave.starPassUntil
    : '';
  const todayMs = Date.parse(`${todayKey}T00:00:00Z`);
  const untilMs = untilKey ? Date.parse(`${untilKey}T00:00:00Z`) : -1;
  const daysLeft = untilMs >= todayMs ? Math.min(STAR_PASS_SPEC.maxStackDays, Math.round((untilMs - todayMs) / 86_400_000) + 1) : 0;
  const active = daysLeft > 0;
  const claimedToday = active && commerceSave?.lastStarPassClaim === todayKey;
  return {
    todayKey,
    active,
    daysLeft,
    untilKey: active ? untilKey : '',
    claimedToday,
    claimableToday: active && !claimedToday,
    spec: STAR_PASS_SPEC,
    immediateGrants: sanitizeGrants(STAR_PASS_SPEC.grants),
    dailyGrants: sanitizeGrants(STAR_PASS_SPEC.dailyGrants),
  };
}

// 仅在月卡有效期内发放当日津贴，防止当日重复领取。
export function claimStarPassDaily({ commerceSave, survivorSave, rewardSave, now = new Date() } = {}) {
  if (!commerceSave || typeof commerceSave !== 'object') {
    return { ok: false, reason: '月卡账本未初始化。' };
  }
  const status = getStarPassStatus(commerceSave, now);
  if (!status.active) {
    return { ok: false, inactive: true, reason: '尚未激活九喵星旅月卡，开通立享 30 天每日津贴！' };
  }
  if (status.claimedToday) {
    return { ok: false, alreadyClaimed: true, reason: '今日星旅月卡专属津贴已领取，明日继续发放！' };
  }
  commerceSave.lastStarPassClaim = status.todayKey;
  const credited = applyGrantsToSaves({
    commerceSave,
    survivorSave,
    rewardSave,
    grants: STAR_PASS_SPEC.dailyGrants,
  });
  return {
    ok: true,
    daysLeft: status.daysLeft,
    untilKey: status.untilKey,
    granted: credited,
    summary: summarizeGrants(credited),
  };
}

// 为游戏入口提供免费补给和首充提示的展示状态。
export function getStorePromoBadge(commerceSave, now = new Date()) {
  const daily = getDailySupplyStatus(commerceSave, now);
  const vip = getVipStatus(commerceSave);
  const pass = getStarPassStatus(commerceSave, now);
  if (!daily.claimedToday || vip.claimableCount > 0 || pass.claimableToday) return '礼';
  const claimedFirst = Array.isArray(commerceSave?.firstBonusClaimed) && commerceSave.firstBonusClaimed.includes('starter_pack_6');
  return claimedFirst ? '' : '惠';
}

// 在同源锁内原子登记已核销回执。数据库写入并回读投影后才允许通知服务端已交付。
export async function deliverCommerceReceipt(order, storage) {
  const receipt = order?.receipt;
  if (order?.status !== 'paid' || !PAYMENT_ORDER_NO.test(order.orderNo ?? '') ||
      receipt?.orderNo !== order.orderNo || receipt.productId !== order.productId ||
      receipt.amountFen !== order.amountFen || !Number.isInteger(receipt.amountFen) ||
      receipt.amountFen < 1 || receipt.amountFen > 10_000_000 || !isRecord(receipt.grants) ||
      typeof receipt.paidAt !== 'string' || !Number.isFinite(Date.parse(receipt.paidAt))) {
    return { ok: false, reason: '付款回执未通过校验，请从订单页重新查询。' };
  }
  if (receipt.productId === STAR_PASS_SPEC.id && !/^\d{4}-\d{2}-\d{2}$/.test(receipt.starPassUntil ?? '')) {
    return { ok: false, reason: '月卡回执未通过校验，请从订单页重新查询。' };
  }
  const source = resolveStorage(storage);
  const retry = { ok: false, reason: '付款已确认。存档写入未完成，请在此浏览器的订单页重新领取。' };
  const grants = sanitizeGrants(receipt.grants);
  const normalized = {
    orderNo: receipt.orderNo, amountFen: receipt.amountFen, productId: receipt.productId, paidAt: receipt.paidAt,
    starPassUntil: receipt.starPassUntil ?? '', grants: { ...grants, firstBonusApplied: receipt.grants.firstBonusApplied === true },
  };
  try {
    const previousCommerce = JSON.parse(source.getItem(COMMERCE_SAVE_KEY) ?? 'null');
    const previousSurvivor = JSON.parse(source.getItem(SAVE_KEY) ?? 'null');
    const previousReward = JSON.parse(source.getItem(REWARD_SAVE_KEY) ?? 'null');
    if ((previousCommerce !== null && ![1, 2].includes(previousCommerce.version)) ||
        (previousReward !== null && previousReward.version !== 1)) return retry;
    if (previousSurvivor !== null) validateSurvivorSave(previousSurvivor);
    await recordPaidDelivery(source, normalized, () => {
      const saves = { commerceSave: loadCommerceSave(source), survivorSave: loadSurvivorSave(source), rewardSave: loadRewardSave(source) };
      if (!canFitCommerceGrants(saves, grants)) throw new Error('SAVE_CAPACITY');
    });
  } catch (error) {
    if (error.message === 'SAVE_CAPACITY') return { ok: false, reason: '付款已确认。存档空间不足，请使用部分货币或道具后在订单页领取。' };
    return retry;
  }
  return { ok: true, commerceSave: loadCommerceSave(source), survivorSave: loadSurvivorSave(source),
    rewardSave: loadRewardSave(source), summary: summarizeGrants(grants) };
}

// 用指定的本地游戏货币兑换生存战术道具。
export function purchaseTacticalItem({ commerceSave, survivorSave, rewardSave, itemId, currency = 'bones' } = {}) {
  const item = TACTICAL_BY_ID.get(itemId);
  if (!item || !commerceSave) return { ok: false, reason: '找不到这件战术道具。' };
  const current = boundedInt(commerceSave.survivorItems?.[itemId], TACTICAL_STACK_LIMIT);
  if (current >= TACTICAL_STACK_LIMIT) return { ok: false, reason: '该战术道具已达携带上限。' };
  if (currency === 'bones') {
    const bones = boundedInt(survivorSave?.bones, WALLET_LIMIT);
    if (bones < item.bonePrice) {
      return { ok: false, shortage: 'bones', needed: item.bonePrice - bones, reason: `骨片不足，还需要 ${item.bonePrice - bones} 骨片。` };
    }
    survivorSave.bones = bones - item.bonePrice;
    commerceSave.survivorItems[itemId] = current + 1;
    return { ok: true, itemId, amount: current + 1, cost: item.bonePrice, currency: 'bones' };
  }
  if (currency === 'stardust') {
    const stardust = boundedInt(rewardSave?.stardust, REWARD_STACK_LIMIT);
    if (stardust < item.stardustPrice) {
      return { ok: false, shortage: 'stardust', needed: item.stardustPrice - stardust, reason: `星砂不足，还需要 ${item.stardustPrice - stardust} 星砂。` };
    }
    rewardSave.stardust = stardust - item.stardustPrice;
    commerceSave.survivorItems[itemId] = current + 1;
    return { ok: true, itemId, amount: current + 1, cost: item.stardustPrice, currency: 'stardust' };
  }
  return { ok: false, reason: '不支持的兑换货币。' };
}

// 仅在拥有战术道具时扣减一个库存。
export function consumeTacticalItem(commerceSave, itemId) {
  if (!TACTICAL_BY_ID.has(itemId) || !commerceSave?.survivorItems) return false;
  const current = boundedInt(commerceSave.survivorItems[itemId], TACTICAL_STACK_LIMIT);
  if (current <= 0) return false;
  commerceSave.survivorItems[itemId] = current - 1;
  return true;
}

// 将奖励规格转换为可展示的货币和道具明细。
export function listGrantChips(grants) {
  if (!grants) return [];
  const chips = [];
  if (grants.bones > 0) {
    chips.push({ icon: '✦', label: `骨片 +${grants.bones.toLocaleString('zh-CN')}`, tone: 'bone' });
  }
  if (grants.stardust > 0) {
    chips.push({ icon: '★', label: `星砂 +${grants.stardust.toLocaleString('zh-CN')}`, tone: 'star' });
  }
  for (const [id, count] of Object.entries(grants.survivorItems || {})) {
    if (count > 0) {
      const spec = TACTICAL_BY_ID.get(id);
      chips.push({ icon: spec?.icon || 'ϟ', label: `${spec?.name || id} ×${count}`, tone: 'tactical' });
    }
  }
  for (const [id, count] of Object.entries(grants.dreamItems || {})) {
    if (count > 0) {
      chips.push({ icon: '✧', label: `${DREAM_ITEM_NAMES[id] || id} ×${count}`, tone: 'dream' });
    }
  }
  return chips;
}


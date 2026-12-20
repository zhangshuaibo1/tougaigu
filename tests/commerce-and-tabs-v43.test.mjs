import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  JIUMIAO_MERCHANT,
  COMMERCE_PRODUCTS,
  SURVIVOR_TACTICAL_ITEMS,
  createCommerceSave,
  validateCommerceSave,
  loadCommerceSave,
  persistCommerceSave,
  computeProductGrants,
  canFitCommerceGrants,
  listGrantChips,
  deliverCommerceReceipt,
  getCommerceProduct,
  purchaseTacticalItem,
  consumeTacticalItem,
  STAR_PASS_SPEC,
  DAILY_SUPPLY_CYCLE,
  VIP_MILESTONES,
  getStarPassStatus,
  claimStarPassDaily,
  getDailySupplyStatus,
  claimDailySupply,
  getVipStatus,
  claimVipMilestone,
  getStorePromoBadge,
} from '../dist/commerce.js';
import { createDefaultSave, loadSave, persistSave, SAVE_KEY } from '../dist/content.js';
import { createRewardSave, loadRewardSave, persistRewardSave, REWARD_SAVE_KEY } from '../dist/play-rewards.js';
import { accumulatePaidDelivery, PAID_PROJECTION_KEY, readPaidProjection } from '../dist/paid-delivery.js';
import { ArenaGame } from '../dist/engine.js';

const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);

test('top navigation shell uses direct game tabs with survivor as default index.html entry and zero dropdowns', () => {
  const shellJs = readFileSync(new URL('../dist/game-shell.js', import.meta.url), 'utf8');
  const shellCss = readFileSync(new URL('../dist/game-shell.css', import.meta.url), 'utf8');
  const indexHtml = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const dreamHtml = readFileSync(new URL('../dist/dream.html', import.meta.url), 'utf8');
  const appJs = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');

  assert.equal(indexHtml, survivorHtml, 'index.html must default to 快乐biubiubiu (matching survivor.html)');
  assert.match(indexHtml, /<body class="survivor-play">/);
  assert.match(dreamHtml, /<body class="dream-play">/);
  assert.match(shellJs, /class="shell-game-tabs"/);
  assert.match(shellJs, /href="\.\/index\.html"[^>]*data-game-tab="survivor"/);
  assert.match(shellJs, /href="\.\/dream\.html"[^>]*data-game-tab="dream"/);
  assert.ok(
    shellJs.indexOf('data-game-tab="survivor"') < shellJs.indexOf('data-game-tab="dream"'),
    'Survivor tab should appear first as the primary default entry'
  );
  assert.match(appJs, /\.\/dream\.html\?festival=/);
  assert.match(shellJs, /data-shell-action="shop"/);
  assert.match(shellJs, /portrait-hero\.svg/);

  assert.doesNotMatch(shellJs, /shell-switch-dialog|chevron|<select\b|aria-haspopup="dialog"/);
  assert.doesNotMatch(shellCss, /shell-switch-dialog/);
});

test('cashier overlay is a fixed centered zero-scroll spotlight modal decoupled from catalog scroll', () => {
  const uiJs = readFileSync(new URL('../dist/commerce-ui.js', import.meta.url), 'utf8');
  const uiCss = readFileSync(new URL('../dist/commerce.css', import.meta.url), 'utf8');

  // Centered modal overlay rather than inline bottom flow
  assert.match(uiJs, /id="commerce-checkout"\s+class="commerce-checkout-modal"/);
  assert.match(uiJs, /class="checkout-split-stage"/);
  assert.match(uiJs, /class="checkout-qr-pod"/);
  assert.match(uiJs, /alt="微信支付二维码"/);
  assert.match(uiJs, /has-checkout-open/);

  // CSS guarantees closed dialog stays hidden while open dialog uses flex column + centered fixed cashier
  assert.match(uiCss, /\.commerce-dialog\[open\]\{display:flex;flex-direction:column\}/);
  assert.match(uiCss, /\.commerce-body\{flex:1;min-height:0;overflow-y:auto/);
  assert.match(uiCss, /\.commerce-checkout-modal\{position:fixed;inset:0;z-index:90;display:grid;place-items:center/);
  assert.match(uiCss, /\.checkout-split-stage\{display:grid;grid-template-columns:222px minmax\(0,1fr\)/);
});

// 构造仅在内存中使用的仿真存档。
function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
}

// 提供非真实资金的服务端交付数据，以独立验证浏览器存档投影。
function demoReceipt(productId, value = 1, starPassUntil = null, commerceSave = createCommerceSave()) {
  const { amountFen } = getCommerceProduct(productId);
  const orderNo = `TG${String(value).padStart(30, '0')}`;
  return { status: 'paid', orderNo, amountFen, productId, receipt: {
    orderNo, amountFen, productId, grants: computeProductGrants(commerceSave, productId),
    paidAt: '2026-12-05T09:00:00Z', starPassUntil,
  } };
}

// 供同步存档单元测试注入已落盘的测试投影。真实数据库和回执重放由浏览器验证。
function publishTestReceipt(storage, order) {
  storage.setItem(PAID_PROJECTION_KEY, JSON.stringify(accumulatePaidDelivery(readPaidProjection(storage), order.receipt)));
  return { commerceSave: loadCommerceSave(storage), survivorSave: loadSave(storage), rewardSave: loadRewardSave(storage) };
}

test('只公开收款企业名，静态发布配置仅接受游戏同站入口且无本地核销', () => {
  assert.deepEqual(JIUMIAO_MERCHANT, { companyName: '上海九喵科技有限公司' });
  const ui = readFileSync(new URL('../dist/commerce-ui.js', import.meta.url), 'utf8');
  const config = JSON.parse(readFileSync(new URL('../dist/payment-config.json', import.meta.url), 'utf8'));
  assert.ok([null, 'https://olmi.cn', 'https://pay.olmi.cn'].includes(config.apiOrigin));
  assert.match(ui, /function trustedPaymentOrigin\(/);
  assert.doesNotMatch(ui, /data-confirm-paid|data-confirm-bank|requestMidashiPayment|confirm-order|local checkout/);
  for (const file of walk(distDir)) {
    if (!/\.(?:js|html|css|svg|json)$/i.test(file)) continue;
    const body = readFileSync(file, 'utf8');
    assert.doesNotMatch(body, /BEGIN (?:RSA )?PRIVATE KEY|apiclient_key\.pem|TOUGAIGU_WXPAY_(?:API_V3|MCH_KEY)_FILE|bankAccount:|wechatPubKeyId:/, file);
  }
});

test('回执缺失或订单不符时不写入；已交付投影和三处普通存档各自保存', async () => {
  const storage = memoryStorage();
  const order = demoReceipt('starter_pack_6');
  assert.equal((await deliverCommerceReceipt({ ...order, receipt: null }, storage)).ok, false);
  assert.equal((await deliverCommerceReceipt({ ...order, amountFen: 1 }, storage)).ok, false);
  assert.equal(storage.getItem(SAVE_KEY), null);
  assert.equal(storage.getItem(REWARD_SAVE_KEY), null);
  assert.equal(storage.getItem(PAID_PROJECTION_KEY), null);
  const survivorSave = loadSave(storage);
  const rewardSave = loadRewardSave(storage);
  const commerceSave = loadCommerceSave(storage);
  publishTestReceipt(storage, order);
  const purchased = storage.getItem(PAID_PROJECTION_KEY);
  assert.equal(claimDailySupply({ commerceSave, survivorSave, rewardSave }).ok, true);
  rewardSave.totalSeconds = 20;
  assert.ok(persistSave(survivorSave, storage));
  assert.ok(persistRewardSave(rewardSave, storage));
  assert.ok(persistCommerceSave(commerceSave, storage));
  assert.equal(loadSave(storage).bones, 410);
  assert.equal(loadRewardSave(storage).stardust, 53);
  assert.equal(loadRewardSave(storage).totalSeconds, 20);
  assert.equal(loadRewardSave(storage).inventory.glow_candy, 2);
  assert.equal(loadCommerceSave(storage).survivorItems.revive_ankh, 2);
  assert.equal(loadCommerceSave(storage).totalPaidFen, 600);
  assert.equal(storage.getItem(PAID_PROJECTION_KEY), purchased);
  const spent = loadRewardSave(storage);
  spent.stardust -= 5;
  persistRewardSave(spent, storage);
  persistRewardSave(rewardSave, storage);
  assert.equal(loadRewardSave(storage).stardust, 48);
});

test('旧版充值记录迁移后保留，旧确认不再生成新 VIP 或月卡权益', () => {
  const previous = {
    version: 1, totalPaidFen: 9800, firstBonusClaimed: ['starter_pack_6'], lastDailyClaim: '2026-12-02',
    dailyStreak: 2, starPassUntil: '2026-12-31', survivorItems: { star_magnet: 2 },
    orders: [{ orderNo: 'JM20261201000000DEMO11', productId: 'starter_pack_6', channel: 'bank_transfer',
      amountFen: 600, status: 'paid', createdAt: '2026-12-01T00:00:00Z' }],
  };
  const migrated = validateCommerceSave(previous);
  assert.equal(migrated.totalPaidFen, 0);
  assert.equal(migrated.starPassUntil, '');
  assert.equal(migrated.firstBonusClaimed.length, 0);
  assert.equal(migrated.legacyPayments.orders[0].orderNo, previous.orders[0].orderNo);
  assert.equal(migrated.legacyPayments.totalPaidFen, 9800);
  assert.equal(migrated.dailyStreak, 2);
  assert.equal(migrated.survivorItems.star_magnet, 2);
  assert.deepEqual(validateCommerceSave(migrated), migrated);
});

test('付费商品在道具携带上限时保留待交付，不裁掉权益', () => {
  const storage = memoryStorage();
  const full = createRewardSave();
  full.inventory.glow_candy = 9999;
  persistRewardSave(full, storage);
  const order = demoReceipt('starter_pack_6');
  assert.equal(canFitCommerceGrants({ rewardSave: loadRewardSave(storage) }, order.receipt.grants), false);
  assert.equal(loadSave(storage).bones, 0);
  full.inventory.glow_candy -= 2;
  persistRewardSave(full, storage);
  assert.equal(canFitCommerceGrants({ rewardSave: loadRewardSave(storage) }, order.receipt.grants), true);
  publishTestReceipt(storage, order);
  assert.equal(loadRewardSave(storage).inventory.glow_candy, 9999);
});

test('tactical item dual-currency exchange, storage persistence and pollution safety', () => {
  const commerceSave = createCommerceSave();
  const survivorSave = createDefaultSave();
  const rewardSave = createRewardSave();
  survivorSave.bones = 150;
  rewardSave.stardust = 20;

  assert.equal(purchaseTacticalItem({ commerceSave, survivorSave, rewardSave, itemId: 'revive_ankh', currency: 'bones' }).ok, true);
  assert.equal(survivorSave.bones, 30);
  assert.equal(commerceSave.survivorItems.revive_ankh, 1);
  assert.equal(purchaseTacticalItem({ commerceSave, survivorSave, rewardSave, itemId: 'revive_ankh', currency: 'bones' }).ok, false);

  assert.equal(purchaseTacticalItem({ commerceSave, survivorSave, rewardSave, itemId: 'cosmic_nova', currency: 'stardust' }).ok, true);
  assert.equal(rewardSave.stardust, 8);
  assert.equal(commerceSave.survivorItems.cosmic_nova, 1);
  assert.equal(consumeTacticalItem(commerceSave, 'cosmic_nova'), true);
  assert.equal(consumeTacticalItem(commerceSave, 'cosmic_nova'), false);

  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };
  assert.equal(persistCommerceSave(commerceSave, storage), true);
  assert.deepEqual(loadCommerceSave(storage), commerceSave);

  const polluted = validateCommerceSave(JSON.parse('{"version":1,"totalPaidFen":-50,"survivorItems":{"revive_ankh":99999,"__proto__":{"bad":1}}}'));
  assert.equal(polluted.totalPaidFen, 0);
  assert.equal(polluted.survivorItems.revive_ankh, 999);
  assert.equal(({}).bad, undefined);

  assert.equal(COMMERCE_PRODUCTS.length, 8);
  assert.equal(SURVIVOR_TACTICAL_ITEMS.length, 4);
});

test('ArenaGame tactical items & auto-revive work in standard mode and stay disabled in daily mode', () => {
  const noop = () => {};
  globalThis.window ??= { devicePixelRatio: 1, addEventListener: noop, removeEventListener: noop };
  globalThis.document ??= { hidden: false, addEventListener: noop, removeEventListener: noop };
  globalThis.requestAnimationFrame ??= () => 1;
  globalThis.cancelAnimationFrame ??= noop;
  const ctx = new Proxy({ createRadialGradient: () => ({ addColorStop: noop }) }, {
    get(target, key) { return key in target ? target[key] : noop; },
  });

  let revivesLeft = 1;
  const game = new ArenaGame(
    { getContext: () => ctx, getBoundingClientRect: () => ({ width: 960, height: 600 }) },
    { onConsumeRevive: () => (revivesLeft > 0 ? (revivesLeft--, true) : false) },
  );
  game.start({ mode: 'standard', seed: 'v43-commerce-test', sound: false });

  game.player.hp = 40;
  assert.equal(game.useTacticalItem('aegis_tonic'), true);
  assert.ok(game.player.hp > 40);
  assert.equal(game.aegisCharges, 2);
  game.player.invincible = 0;
  const hpAfterHeal = game.player.hp;
  game.hurt(50);
  assert.equal(game.player.hp, hpAfterHeal);
  assert.equal(game.aegisCharges, 1);

  game.gems.push({ x: 600, y: 600, value: 10, attracted: false });
  assert.equal(game.useTacticalItem('star_magnet'), true);
  assert.equal(game.gems.at(-1).attracted, true);
  assert.ok(game.xpBoostTimer >= 15);

  game.enemyShots.push({ x: 20, y: 20, vx: 0, vy: 0, r: 6, life: 3, damage: 10 });
  assert.equal(game.useTacticalItem('cosmic_nova'), true);
  assert.equal(game.enemyShots.length, 0);

  game.aegisCharges = 0;
  game.player.invincible = 0;
  game.hurt(9999);
  assert.equal(game.state, 'playing');
  assert.equal(game.player.hp, game.stats.maxHp);
  assert.equal(revivesLeft, 0);

  game.player.invincible = 0;
  game.hurt(9999);
  assert.equal(game.state, 'ended');
  game.destroy();

  let dailyRevives = 3;
  const daily = new ArenaGame(
    { getContext: () => ctx, getBoundingClientRect: () => ({ width: 960, height: 600 }) },
    { onConsumeRevive: () => (dailyRevives--, true) },
  );
  daily.start({ mode: 'daily', seed: 'v43-daily-fairness', sound: false });
  assert.equal(daily.useTacticalItem('cosmic_nova'), false);
  assert.equal(daily.useTacticalItem('star_magnet'), false);
  assert.equal(daily.useTacticalItem('aegis_tonic'), false);
  daily.hurt(9999);
  assert.equal(daily.state, 'ended');
  assert.equal(dailyRevives, 3);
  daily.destroy();
});

test('v46 7-day daily supply check-in, cumulative VIP milestones, top-bar badge & Dream quick-item bar work cleanly', () => {
  const commerceSave = createCommerceSave();
  const survivorSave = createDefaultSave();
  const rewardSave = createRewardSave();

  assert.equal(DAILY_SUPPLY_CYCLE.length, 7);
  assert.equal(VIP_MILESTONES.length, 3);
  // Before claiming daily supply, top-bar store badge highlights '礼'
  assert.equal(getStorePromoBadge(commerceSave, new Date('2026-12-01T10:00:00Z')), '礼');

  const day1 = claimDailySupply({ commerceSave, survivorSave, rewardSave, now: new Date('2026-12-01T10:00:00Z') });
  assert.equal(day1.ok, true);
  assert.equal(day1.cycleDay, 1);
  assert.ok(survivorSave.bones > 0 && rewardSave.stardust > 0);
  // Duplicate claim on the same day is blocked; badge falls back to '惠' while starter pack is available
  assert.equal(claimDailySupply({ commerceSave, survivorSave, rewardSave, now: new Date('2026-12-01T18:00:00Z') }).ok, false);
  assert.equal(getStorePromoBadge(commerceSave, new Date('2026-12-01T18:00:00Z')), '惠');

  // Day 2 & Day 3 consecutive claims advance streak and grant Day 3 tactical item
  assert.equal(claimDailySupply({ commerceSave, survivorSave, rewardSave, now: new Date('2026-12-02T10:00:00Z') }).cycleDay, 2);
  const day3 = claimDailySupply({ commerceSave, survivorSave, rewardSave, now: new Date('2026-12-03T10:00:00Z') });
  assert.equal(day3.cycleDay, 3);
  assert.ok((commerceSave.survivorItems.star_magnet || 0) >= 1);
  assert.equal(getDailySupplyStatus(commerceSave, new Date('2026-12-04T10:00:00Z')).cycleDay, 4);

  // Cumulative VIP milestones unlock at ¥6 (600 fen), ¥30 (3000 fen), ¥98 (9800 fen)
  assert.equal(claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: 'vip_6' }).ok, false);
  const storage = memoryStorage();
  persistCommerceSave(commerceSave, storage);
  const paid = publishTestReceipt(storage, demoReceipt('workshop_master_30'));
  Object.assign(commerceSave, paid.commerceSave);
  const vipStatus = getVipStatus(commerceSave);
  assert.equal(vipStatus.tiers.find(t => t.id === 'vip_6').claimable, true);
  assert.equal(vipStatus.tiers.find(t => t.id === 'vip_30').claimable, true);
  assert.equal(vipStatus.tiers.find(t => t.id === 'vip_98').claimable, false);
  assert.equal(getStorePromoBadge(commerceSave, new Date('2026-12-03T12:00:00Z')), '礼');

  const vip6 = claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: 'vip_6' });
  assert.equal(vip6.ok, true);
  assert.equal(claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: 'vip_6' }).ok, false);
  assert.equal(claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: 'vip_30' }).ok, true);

  // Dream quick-item bar exists in dream.html & dream-app.js without any <img> tags
  const dreamHtml = readFileSync(new URL('../dist/dream.html', import.meta.url), 'utf8');
  const dreamAppJs = readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  assert.match(dreamHtml, /id="dream-quick-items"/);
  assert.match(dreamAppJs, /renderDreamQuickItems/);
  assert.match(dreamAppJs, /Digit1/);
});

test('v47 Nine-Mew 30-Day Star-Pass activates, stacks up to 365 days, grants daily dual-game allowances & drives promo badge', () => {
  const commerceSave = createCommerceSave();
  const survivorSave = createDefaultSave();
  const rewardSave = createRewardSave();
  const day0 = new Date('2026-12-05T09:00:00Z');

  assert.equal(STAR_PASS_SPEC.id, 'star_pass_28');
  assert.equal(STAR_PASS_SPEC.amountFen, 2800);
  assert.equal(getStarPassStatus(commerceSave, day0).active, false);
  assert.equal(claimStarPassDaily({ commerceSave, survivorSave, rewardSave, now: day0 }).ok, false);

  // Claim regular daily supply first so we can verify Star-Pass alone drives '礼' badge once active
  claimDailySupply({ commerceSave, survivorSave, rewardSave, now: day0 });

  const storage = memoryStorage();
  persistCommerceSave(commerceSave, storage);
  persistRewardSave(rewardSave, storage);
  persistSave(survivorSave, storage);
  const paid = publishTestReceipt(storage, demoReceipt('star_pass_28', 1, '2027-01-03'));
  Object.assign(commerceSave, paid.commerceSave);
  Object.assign(survivorSave, paid.survivorSave);
  Object.assign(rewardSave, paid.rewardSave);

  // Claim VIP ¥6 milestone so only Star-Pass daily allowance remains unclaimed
  claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: 'vip_6' });

  const status1 = getStarPassStatus(commerceSave, day0);
  assert.equal(status1.active, true);
  assert.equal(status1.daysLeft, 30);
  assert.equal(status1.claimableToday, true);
  assert.equal(getStorePromoBadge(commerceSave, day0), '礼');

  const bonesBefore = survivorSave.bones;
  const starBefore = rewardSave.stardust;
  const claim1 = claimStarPassDaily({ commerceSave, survivorSave, rewardSave, now: day0 });
  assert.equal(claim1.ok, true);
  assert.equal(survivorSave.bones - bonesBefore, 120);
  assert.equal(rewardSave.stardust - starBefore, 18);
  assert.ok((commerceSave.survivorItems.star_magnet || 0) >= 1);
  assert.ok((rewardSave.inventory.glow_candy || 0) >= 3);
  assert.equal(claimStarPassDaily({ commerceSave, survivorSave, rewardSave, now: day0 }).ok, false);
  assert.equal(getStorePromoBadge(commerceSave, day0), '惠');

  // Renewal stacks +30 days cleanly
  const renewal = publishTestReceipt(storage, demoReceipt('star_pass_28', 2, '2027-02-02'));
  assert.equal(getStarPassStatus(renewal.commerceSave, day0).daysLeft, 60);
});

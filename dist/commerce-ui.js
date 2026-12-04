import {
  JIUMIAO_MERCHANT,
  PAYMENT_ORDER_NO,
  SURVIVOR_TACTICAL_ITEMS,
  COMMERCE_PRODUCTS,
  STAR_PASS_SPEC,
  DAILY_SUPPLY_CYCLE,
  loadCommerceSave,
  persistCommerceSave,
  getCommerceProduct,
  computeProductGrants,
  summarizeGrants,
  listGrantChips,
  formatYuan,
  getDailySupplyStatus,
  claimDailySupply,
  getStarPassStatus,
  claimStarPassDaily,
  getVipStatus,
  claimVipMilestone,
  getStorePromoBadge,
  canFitCommerceGrants,
  deliverCommerceReceipt,
  purchaseTacticalItem,
} from './commerce.js';
import {
  CHARACTERS,
  META_UPGRADES,
  loadSave as loadSurvivorSave,
  persistSave as persistSurvivorSave,
  metaCost,
  buyMeta,
  unlockCharacter,
} from './content.js';
import {
  REWARD_ITEMS,
  loadRewardSave,
  persistRewardSave,
  purchaseRewardItem,
} from './play-rewards.js';
import { PAID_DELIVERY_LOCK, PAID_PROJECTION_KEY, restorePaidProjection, WALLET_MUTATION_LOCK } from './paid-delivery.js';
const PAYMENT_RECOVERY_KEY = 'tougaigu.payment-recovery.v1';
// 将动态数据转义后再写入商城模板。
const esc = val => String(val ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 用当前中文界面格式呈现整数数量。
const num = n => Math.floor(Number(n) || 0).toLocaleString('zh-CN');

// 将商品发放明细渲染为紧凑列表。
function renderChipPills(grants) {
  return listGrantChips(grants)
    .map(chip => `<span class="grant-chip is-${esc(chip.tone)}"><i>${esc(chip.icon)}</i>${esc(chip.label)}</span>`)
    .join('');
}

// 分开人民币金额的元和分进行展示。
function formatPriceParts(amountFen) {
  const yuan = Math.floor((Number(amountFen) || 0) / 100);
  const cents = String(Math.abs(Number(amountFen) || 0) % 100).padStart(2, '0');
  return { yuan: String(yuan), cents };
}

// 挂载两个游戏共用的商城和微信扫码收银台。
export function createCommerceStore({
  gameId = 'dream',
  setSurvivorState,
  onSyncRewards,
  onUseDreamItem,
  onUseSurvivorItem,
  onOpen,
  onClose,
  onNotice,
} = {}) {
  let commerceSave = loadCommerceSave();
  let selectedTab = 'bundles';
  let activeOrder = null;
  let apiBase = '';
  let paymentReady = false;
  let paymentBusy = false;
  let paymentState = { active: null, orders: [], claimedProducts: [] };
  let pollTimer = null;
  let statusMessage = '';

  const dialog = document.createElement('dialog');
  dialog.id = 'commerce-dialog';
  dialog.className = 'commerce-dialog';
  dialog.setAttribute('aria-labelledby', 'commerce-title');
  dialog.innerHTML = `
    <header class="commerce-head">
      <div class="commerce-brand-block">
        <h2 id="commerce-title">星海补给商城</h2>
      </div>
      <div class="commerce-wallets" aria-label="当前账户余额">
        <span class="commerce-pill is-bone" title="用于再活一局角色唤醒、永久技能升级与战术道具">✦ <b id="commerce-bones">0</b> <small>骨片</small></span>
        <span class="commerce-pill is-star" title="用于掀起你的头盖骨解谜道具与双端兑换">★ <b id="commerce-stardust">0</b> <small>星砂</small></span>
      </div>
      <button type="button" class="commerce-close" aria-label="关闭星海商城">×</button>
    </header>
    <nav class="commerce-tabs" aria-label="商城分类">
      <button type="button" data-store-tab="bundles" aria-pressed="true">超值礼包</button>
      <button type="button" data-store-tab="upgrade" aria-pressed="false">骨片与技能升级</button>
      <button type="button" data-store-tab="items" aria-pressed="false">星砂与双端道具</button>
      <button type="button" data-store-tab="orders" aria-pressed="false">订单</button>
    </nav>
    <p id="commerce-payment-state" class="commerce-status" role="status" aria-live="polite"></p>
    <p id="commerce-status" class="commerce-status" role="status" aria-live="polite" hidden></p>
    <div id="commerce-body" class="commerce-body"></div>
    <div id="commerce-checkout" class="commerce-checkout-modal" role="region" aria-label="微信支付收银台" hidden></div>
  `;
  document.body.append(dialog);
  // 在当前商城中定位元素，多个游戏页使用同一套选择器。
  const $ = sel => dialog.querySelector(sel);

  // 同步两端游戏和商城最新存档，避免用旧界面余额覆盖已发放骨片。
  function readStates() {
    commerceSave = loadCommerceSave();
    const survivorSave = loadSurvivorSave();
    const rewardSave = loadRewardSave();
    return { commerceSave, survivorSave, rewardSave };
  }

  // 反映本页在启动恢复或其他标签页交付时看到的新权益。
  function showPaidProjection() {
    const state = readStates();
    setSurvivorState?.(state.survivorSave);
    onSyncRewards?.(state);
    if (dialog.open) render();
  }

  // 仅监听支付投影，不在旧标签页同步或覆盖普通游玩进度。
  function handlePaidStorage(event) {
    if (event.key === PAID_PROJECTION_KEY && event.newValue) showPaidProjection();
  }

  // 冷启动可离线重建已确认到账的投影，包括服务端已经收讫的订单。
  async function restorePaidOnStart() {
    if (!globalThis.indexedDB || !navigator.locks) return;
    try {
      const paid = await navigator.locks.request(PAID_DELIVERY_LOCK, () => restorePaidProjection(localStorage));
      if (paid.revision) showPaidProjection();
    } catch {
      // 免费游戏可继续，检查收银台时会明确确认当前存储可用性。
    }
  }

  // 持久化免费游戏动作的存档并同步两个界面。
  function saveStates({ survivorSave, rewardSave }) {
    persistCommerceSave(commerceSave);
    if (survivorSave) {
      persistSurvivorSave(survivorSave);
      setSurvivorState?.(survivorSave);
    }
    if (rewardSave) {
      persistRewardSave(rewardSave);
    }
    onSyncRewards?.({ commerceSave, survivorSave, rewardSave });
  }

  // 以可访问状态文字反馈当前操作结果。
  function flashStatus(msg) {
    statusMessage = msg || '';
    const el = $('#commerce-status');
    if (!el) return;
    el.textContent = statusMessage;
    el.hidden = !statusMessage;
    if (msg) onNotice?.(msg);
  }

  // 请求只发送至页面配置指定的受信支付入口，凭据由同站的 HttpOnly Cookie 持有。
  async function requestPayment(path, method = 'GET', body) {
    const response = await fetch(`${apiBase}${path}`, {
      method, credentials: 'include', cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(9000), headers: {
        Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}),
      }, body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => null);
      throw new Error(typeof detail?.code === 'string' ? detail.code : 'PAYMENT_UNAVAILABLE');
    }
    return response.json();
  }

  // 只信任同源或同站子域的规范化 HTTPS 支付入口，避免配置指向第三方收款端。
  function trustedPaymentOrigin(value) {
    if (typeof value !== 'string' || !/^https:\/\/[a-z0-9.-]+$/i.test(value)) return false;
    let url, site;
    try { url = new URL(value); site = new URL(location.href); } catch { return false; }
    if (url.origin !== value || url.protocol !== 'https:' || url.port || url.pathname !== '/') return false;
    if (url.origin === site.origin) return true;
    const siteHost = site.hostname.replace(/^www\./, '');
    return url.hostname !== siteHost && url.hostname.endsWith(`.${siteHost}`);
  }

  // 读取站点配置。空配置或不受信入口时商城的收费入口保持关闭。
  async function configurePayment() {
    const response = await fetch('./payment-config.json', { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (!response.ok) return false;
    const { apiOrigin } = await response.json();
    if (!trustedPaymentOrigin(apiOrigin)) return false;
    if (!navigator.locks || !globalThis.indexedDB || typeof crypto.randomUUID !== 'function') return false;
    const key = 'tougaigu.payment-storage.v1';
    localStorage.setItem(key, '1');
    if (localStorage.getItem(key) !== '1') return false;
    apiBase = `${apiOrigin}/api/payments/tougaigu`;
    return true;
  }

  // 读取下单前保存的原始请求标识，账户恢复不发送新的下单请求。
  function pendingCheckout() {
    const raw = localStorage.getItem(PAYMENT_RECOVERY_KEY);
    if (raw === null) return null;
    const reference = JSON.parse(raw);
    if (reference.apiBase !== apiBase || !/^[a-f0-9-]{36}$/.test(reference.input?.requestId ?? '') ||
        !getCommerceProduct(reference.input.productId)) throw new Error('ORDER_REFERENCE_INVALID');
    return reference.input;
  }

  // 已知写结果之前保留原请求；查原请求确认入账后才清除本机引用。
  async function recoverCheckout(input) {
    try {
      const order = await requestPayment(`/requests/${input.requestId}`);
      if (order.productId !== input.productId || order.amountFen !== input.amountFen ||
          !PAYMENT_ORDER_NO.test(order.orderNo ?? '')) throw new Error('ORDER_MISMATCH');
      localStorage.removeItem(PAYMENT_RECOVERY_KEY);
      return order;
    } catch (error) {
      if (error.message !== 'ORDER_NOT_FOUND') throw error;
      return null;
    }
  }

  // 回执交付使用当前页和两个游戏标签页共用的锁，锁内重新读取服务器订单。
  async function syncOrderState(checkActive = false) {
    let state = await requestPayment('/orders');
    if (checkActive && state.active && ['creating', 'pending'].includes(state.active.status)) {
      await requestPayment(`/orders/${state.active.orderNo}/check`, 'POST');
      state = await requestPayment('/orders');
    }
    if (state.active?.receipt) {
      const delivered = await navigator.locks.request(WALLET_MUTATION_LOCK, () => deliverCommerceReceipt(state.active));
      if (!delivered.ok) {
        flashStatus(delivered.reason);
      } else {
        commerceSave = delivered.commerceSave;
        setSurvivorState?.(delivered.survivorSave);
        onSyncRewards?.(delivered);
        await requestPayment(`/orders/${state.active.orderNo}/delivery`, 'POST');
        state = await requestPayment('/orders');
        flashStatus(`已发放到存档。${delivered.summary}`);
      }
    }
    const changed = JSON.stringify(paymentState) !== JSON.stringify(state);
    paymentState = state;
    if (activeOrder) activeOrder = state.active?.orderNo === activeOrder.orderNo ? state.active : null;
    return changed;
  }

  // 停止本窗口的查询计时器。服务端订单保留，之后可从订单页继续。
  function stopPolling() {
    if (pollTimer !== null) clearTimeout(pollTimer);
    pollTimer = null;
  }

  // 打开收银台期间串行查原单，服务端额外限频。
  function startOrderPolling() {
    stopPolling();
    if (!dialog.open || !activeOrder) return;
    pollTimer = setTimeout(checkPayment, 10_000);
  }

  // 收银台关闭后将焦点还给当前商城分类，保留原订单供之后查询。
  function closeCheckout() {
    activeOrder = null;
    stopPolling();
    renderCheckoutOverlay();
    $('[data-store-tab][aria-pressed="true"]')?.focus();
  }

  // 用户和计时器均只能查询微信付款状态，发货依赖服务端回执。
  async function checkPayment() {
    if (paymentBusy) return;
    paymentBusy = true;
    try {
      const wasCheckout = Boolean(activeOrder);
      const changed = await navigator.locks.request(PAID_DELIVERY_LOCK, () => syncOrderState(true));
      if (changed && dialog.open) {
        render();
        if (wasCheckout && !activeOrder) $('[data-store-tab][aria-pressed="true"]')?.focus();
      }
    } catch {
      flashStatus('支付状态暂未确认。请保留本次订单，稍后查询。');
    } finally {
      paymentBusy = false;
      startOrderPolling();
    }
  }

  // 进入商城后建立会话并恢复原订单。未配置或不可访问时禁用购买。
  async function openPaymentSession() {
    if (paymentBusy) return;
    paymentBusy = true;
    paymentReady = false;
    try {
      if (!apiBase && !(await configurePayment())) return;
      await navigator.locks.request(PAID_DELIVERY_LOCK, async () => {
        await restorePaidProjection(localStorage, true);
        const info = await requestPayment('/session', 'POST');
        if (info.protocol !== 'tougaigu-native-v1' || !info.session) {
          paymentState = { active: null, orders: [], claimedProducts: [] };
          return;
        }
        await syncOrderState();
        paymentReady = info.ready === true;
        const reference = pendingCheckout();
        if (reference) await recoverCheckout(reference);
      });
    } catch {
      flashStatus('支付暂不可用。已有订单可在原浏览器稍后查询。');
    } finally {
      paymentBusy = false;
      if (dialog.open) render();
    }
  }

  // 仅向服务端提交商品和待核对价格；超时后读取同一浏览器的现有订单。
  async function initiateCheckout(productId) {
    if (!paymentReady || paymentBusy) return;
    const product = getCommerceProduct(productId);
    if (!product) return;
    paymentBusy = true;
    try {
      await navigator.locks.request(PAID_DELIVERY_LOCK, async () => {
        await syncOrderState();
        let input = pendingCheckout();
        const recovered = input ? await recoverCheckout(input) : null;
        if (recovered) {
          activeOrder = paymentState.active;
          return;
        }
        if (paymentState.active) {
          activeOrder = paymentState.active;
          return;
        }
        if (input && productId !== input.productId) throw new Error('PREVIOUS_REQUEST');
        if (!input) {
          const grants = previewGrants(productId);
          if (!grants) throw new Error('PRODUCT_LIMIT');
          if (!canFitCommerceGrants(readStates(), grants)) throw new Error('SAVE_CAPACITY');
          input = { productId, amountFen: product.amountFen, gameId, requestId: crypto.randomUUID() };
          const reference = JSON.stringify({ apiBase, input });
          localStorage.setItem(PAYMENT_RECOVERY_KEY, reference);
          if (localStorage.getItem(PAYMENT_RECOVERY_KEY) !== reference) throw new Error('ORDER_REFERENCE_UNSAVED');
        }
        try {
          const order = await requestPayment('/orders', 'POST', input);
          if (order.productId !== input.productId || order.amountFen !== input.amountFen ||
              !PAYMENT_ORDER_NO.test(order.orderNo ?? '')) throw new Error('ORDER_MISMATCH');
          localStorage.removeItem(PAYMENT_RECOVERY_KEY);
          activeOrder = order;
          await syncOrderState();
        } catch (error) {
          if (['PRODUCT_LIMIT', 'PRICE_CHANGED', 'INVALID_ORDER', 'PREPAY_REJECTED'].includes(error.message)) {
            localStorage.removeItem(PAYMENT_RECOVERY_KEY);
          } else {
            await recoverCheckout(input);
          }
          await syncOrderState();
          activeOrder = paymentState.active;
          if (!activeOrder) throw error;
        }
      });
    } catch (error) {
      const message = {
        PRODUCT_LIMIT: '该商品已达到购买上限。',
        PRICE_CHANGED: '商品价格已更新，请刷新后重新查看。',
        PREVIOUS_REQUEST: '上次下单结果尚未确认。请选择上次商品查询该笔请求。',
        SAVE_CAPACITY: '存档空间不足，请使用部分货币或道具后再购买。',
        PREPAY_REJECTED: '本次下单未成功，订单已关闭且不会扣款，请重新发起购买。',
      };
      flashStatus(Object.hasOwn(message, error.message) ? message[error.message] : '订单结果暂未确认，请先在订单页查询。');
    } finally {
      paymentBusy = false;
      if (dialog.open) render();
      startOrderPolling();
    }
  }

  // 查询服务端首充记录，显示购买预览和限购状态。
  function previewGrants(productId) {
    return computeProductGrants({ firstBonusClaimed: paymentState.claimedProducts }, productId);
  }

  // 只有受信服务和存档均可用时开放购买入口。
  function renderProductCard(product) {
    const grants = previewGrants(product.id);
    const soldOut = !grants;
    const chipsHtml = renderChipPills(grants || product.grants);
    return `
      <article class="commerce-card ${soldOut ? 'is-claimed' : ''}" style="--card-accent:${esc(product.accent)}">
        <div class="commerce-card-top">
          <span class="commerce-tag">${esc(soldOut ? '已享首充礼' : grants?.firstBonusApplied && product.firstDouble ? '✦ 首充双倍生效中' : product.tag)}</span>
          <strong class="commerce-price">${esc(product.priceLabel)}</strong>
        </div>
        <h3>${esc(product.name)}</h3>
        <p class="commerce-sub">${esc(product.subtitle)}</p>
        <div class="commerce-chip-group">${chipsHtml}</div>
        <button type="button" class="commerce-buy-btn" data-buy-product="${esc(product.id)}" ${soldOut || !paymentReady ? 'disabled' : ''}>
          <span>${soldOut ? '已购' : `购买 · ${product.priceLabel}`}</span>
        </button>
      </article>
    `;
  }

  // 渲染免费签到和已核销订单回馈的可领取状态。
  function renderWelfareStrip() {
    const daily = getDailySupplyStatus(commerceSave);
    const vip = getVipStatus(commerceSave);
    const maxThreshold = 9800;
    const vipRatio = Math.min(100, Math.round((vip.totalPaidFen / maxThreshold) * 100));
    return `
      <section class="commerce-welfare-strip" aria-label="每日星海补给与累充回馈">
        <article class="welfare-card is-daily ${daily.claimedToday ? 'is-done' : ''}">
          <div class="welfare-top">
            <span class="welfare-badge">✦ 每日免费星海签到 · 连签 ${daily.streak} 天</span>
            <small>${esc(daily.entry.title)}</small>
          </div>
          <div class="daily-cycle-track" aria-hidden="true">
            ${DAILY_SUPPLY_CYCLE.map(step => {
              const state = step.day < daily.cycleDay || (step.day === daily.cycleDay && daily.claimedToday)
                ? 'done'
                : (step.day === daily.cycleDay ? 'today' : '');
              return `<span class="daily-step ${state} ${step.milestone ? 'is-mile' : ''}">D${step.day}</span>`;
            }).join('')}
          </div>
          <div class="commerce-chip-group compact">${renderChipPills(daily.grants)}</div>
          <button type="button" class="welfare-claim-btn" data-claim-daily ${daily.claimedToday ? 'disabled' : ''}>
            ${daily.claimedToday ? '今日免费补给已签收 ✓（明日继续）' : `免费领取今日星礼（${daily.entry.title}）`}
          </button>
        </article>

        <article class="welfare-card is-vip">
          <div class="welfare-top">
            <span class="welfare-badge is-gold">♛ ${esc(vip.activeBadge)}</span>
            <small>累计核销订单金额 <b>${esc(formatYuan(vip.totalPaidFen))}</b>${vip.nextTier ? ` · 距下一档差 ${esc(formatYuan(vip.nextTier.thresholdFen - vip.totalPaidFen))}` : ' · 已满阶 ✓'}</small>
          </div>
          <div class="vip-bar-track" aria-hidden="true"><i style="width:${vipRatio}%"></i></div>
          <div class="vip-tier-list">
            ${vip.tiers.map(tier => `
              <div class="vip-tier-pill ${tier.claimed ? 'is-claimed' : tier.claimable ? 'is-ready' : ''}" title="${esc(summarizeGrants(tier.grants))}">
                <div>
                  <b>${esc(tier.badge.split(' ')[0])} · ${esc(formatYuan(tier.thresholdFen))}</b>
                  <small>${esc(summarizeGrants(tier.grants))}</small>
                </div>
                <button type="button" data-claim-vip="${esc(tier.id)}" ${!tier.claimable ? 'disabled' : ''}>
                  ${tier.claimed ? '已领 ✓' : tier.claimable ? '领取' : '待解锁'}
                </button>
              </div>
            `).join('')}
          </div>
        </article>
      </section>
    `;
  }

  // 渲染当前月卡、单日津贴和购买控件。
  function renderStarPassBanner() {
    const pass = getStarPassStatus(commerceSave);
    return `
      <section class="commerce-starpass-card ${pass.active ? 'is-active' : ''}" aria-label="九喵星旅30日通行月卡">
        <div class="starpass-main">
          <div class="starpass-title-row">
            <span class="starpass-emblem">👑 ${esc(STAR_PASS_SPEC.tag)}</span>
            ${pass.active
              ? `<span class="starpass-days-pill">✦ 月卡生效中 · 剩余 <b>${pass.daysLeft}</b> 天（至 ${esc(pass.untilKey)}）</span>`
              : '<span class="starpass-days-pill is-idle">双端通用 · 皇冠九喵星宠伴飞特权</span>'}
          </div>
          <h3>${esc(STAR_PASS_SPEC.name)}</h3>
          <p>${esc(STAR_PASS_SPEC.subtitle)}</p>
          <div class="starpass-rewards-dual">
            <div><small>开通/续期立得：</small><div class="commerce-chip-group compact">${renderChipPills(pass.immediateGrants)}</div></div>
            <div><small>连续30天每日领：</small><div class="commerce-chip-group compact">${renderChipPills(pass.dailyGrants)}</div></div>
          </div>
        </div>
        <div class="starpass-actions">
          ${pass.active ? `
            <button type="button" class="welfare-claim-btn" data-claim-starpass ${pass.claimedToday ? 'disabled' : ''}>
              ${pass.claimedToday ? '今日月卡津贴已领 ✓' : '领取今日月卡津贴 ✦'}
            </button>
          ` : ''}
          <button type="button" class="commerce-buy-btn is-pass" data-buy-product="${esc(STAR_PASS_SPEC.id)}" ${paymentReady ? '' : 'disabled'}>
            <span>${pass.active ? `续期 30 天 · ${STAR_PASS_SPEC.priceLabel}` : `开通 · ${STAR_PASS_SPEC.priceLabel}`}</span>
          </button>
        </div>
      </section>
    `;
  }

  // 渲染免费补给、礼包及月卡目录。
  function renderBundlesView() {
    const bundles = COMMERCE_PRODUCTS.filter(p => p.category === 'bundle');
    return `
      ${renderWelfareStrip()}
      ${renderStarPassBanner()}
      <div class="commerce-grid">${bundles.map(renderProductCard).join('')}</div>
    `;
  }

  // 渲染骨片商品、技能升级和角色解锁。
  function renderUpgradeView(survivorSave) {
    const bonePacks = COMMERCE_PRODUCTS.filter(p => p.category === 'bones');
    const allMaxed = META_UPGRADES.every(m => (survivorSave.meta[m.id] || 0) >= m.max);
    const cheapest = META_UPGRADES
      .filter(m => (survivorSave.meta[m.id] || 0) < m.max)
      .sort((a, b) => metaCost(a.id, survivorSave.meta[a.id] || 0) - metaCost(b.id, survivorSave.meta[b.id] || 0))[0];
    const quickCost = cheapest ? metaCost(cheapest.id, survivorSave.meta[cheapest.id] || 0) : 0;

    return `
      <div class="commerce-section-head">
        <h3>骨片直充补给（首充双倍）</h3>
        <span>当前余额：<b>${num(survivorSave.bones)}</b> 骨片</span>
      </div>
      <div class="commerce-grid is-two">${bonePacks.map(renderProductCard).join('')}</div>

      <div class="commerce-section-head">
        <h3>《再活一局》骨骼工坊 · 永久技能直升</h3>
        <button type="button" class="commerce-quick-btn" data-smart-upgrade ${allMaxed ? 'disabled' : ''}>
          ${allMaxed ? '全部永久技能已满级 ✓' : `⚡ 一键智能强化（${cheapest.name} · ${num(quickCost)} 骨片）`}
        </button>
      </div>
      <div class="commerce-skill-grid">
        ${META_UPGRADES.map(item => {
          const lvl = survivorSave.meta[item.id] || 0;
          const full = lvl >= item.max;
          const cost = metaCost(item.id, lvl);
          return `
            <article class="commerce-skill-card">
              <div class="commerce-skill-top">
                <b style="color:${esc(item.color)}">${esc(item.name)}</b>
                <span>Lv.${lvl} / ${item.max}</span>
              </div>
              <p>${esc(item.description)}</p>
              <div class="commerce-skill-pips">${Array.from({ length: item.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div>
              <button type="button" class="commerce-action-btn" data-upgrade-meta="${esc(item.id)}" ${full ? 'disabled' : ''}>
                ${full ? '已满级 ✓' : survivorSave.bones >= cost ? `升级至 Lv.${lvl + 1}（${num(cost)} 骨片）` : `骨片不足 · 需 ${num(cost)}`}
              </button>
            </article>
          `;
        }).join('')}
      </div>

      <div class="commerce-section-head">
        <h3>星际伙伴快速唤醒</h3>
        <span>已唤醒 ${survivorSave.unlockedCharacters.length} / ${CHARACTERS.length}</span>
      </div>
      <div class="commerce-hero-row">
        ${CHARACTERS.filter(h => h.unlockCost > 0).map(hero => {
          const unlocked = survivorSave.unlockedCharacters.includes(hero.id);
          return `
            <div class="commerce-hero-chip ${unlocked ? 'is-owned' : ''}">
              <div>
                <strong>${esc(hero.name)} · ${esc(hero.title)}</strong>
                <small>${esc(hero.description)}</small>
              </div>
              <button type="button" class="commerce-action-btn compact" data-unlock-hero="${esc(hero.id)}" ${unlocked ? 'disabled' : ''}>
                ${unlocked ? '已唤醒 ✓' : `${num(hero.unlockCost)} 骨片唤醒`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // 渲染星砂商品和两个游戏的道具兑换。
  function renderItemsView(survivorSave, rewardSave) {
    const stardustPacks = COMMERCE_PRODUCTS.filter(p => p.category === 'stardust');
    return `
      <div class="commerce-section-head">
        <h3>星砂直充补给（首充双倍）</h3>
        <span>当前余额：<b>${num(rewardSave.stardust)}</b> 星砂</span>
      </div>
      <div class="commerce-grid is-two">${stardustPacks.map(renderProductCard).join('')}</div>

      <div class="commerce-section-head">
        <h3>《再活一局》星海战术道具（冒险 / 无尽模式可用）</h3>
        <span>支持骨片或星砂双币兑换</span>
      </div>
      <div class="commerce-item-grid">
        ${SURVIVOR_TACTICAL_ITEMS.map(item => {
          const count = commerceSave.survivorItems[item.id] || 0;
          const canUseNow = gameId === 'survivor' && item.id !== 'revive_ankh' && count > 0 && Boolean(onUseSurvivorItem);
          return `
            <article class="commerce-item-card">
              <div class="commerce-item-head">
                <span class="commerce-item-icon" style="color:${esc(item.color)}">${esc(item.icon)}</span>
                <div>
                  <h4>${esc(item.name)} <b>×${count}</b></h4>
                  <small>${esc(item.badge)} · 快捷键 [${esc(item.keyHint)}]</small>
                </div>
              </div>
              <p>${esc(item.desc)}</p>
              <div class="commerce-item-btns">
                <button type="button" data-buy-tactical="${esc(item.id)}" data-currency="bones">${item.bonePrice} 骨片兑换</button>
                <button type="button" data-buy-tactical="${esc(item.id)}" data-currency="stardust">${item.stardustPrice} 星砂兑换</button>
                ${canUseNow ? `<button type="button" class="is-use" data-use-tactical="${esc(item.id)}">局内施放</button>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="commerce-section-head">
        <h3>《掀起你的头盖骨》主线解谜道具</h3>
        <span>与顶部「礼物」随身邮包实时互通</span>
      </div>
      <div class="commerce-item-grid is-three">
        ${REWARD_ITEMS.map(item => {
          const count = rewardSave.inventory?.[item.id] || 0;
          const canUseDream = gameId === 'dream' && count > 0 && Boolean(onUseDreamItem);
          return `
            <article class="commerce-item-card">
              <div class="commerce-item-head">
                <img src="./assets/reward-${esc(item.id)}.svg" alt="" width="42" height="42">
                <div>
                  <h4>${esc(item.name)} <b>×${count}</b></h4>
                  <small>${item.price} 星砂兑换</small>
                </div>
              </div>
              <p>${esc(item.desc)}</p>
              <div class="commerce-item-btns">
                <button type="button" data-buy-dream="${esc(item.id)}">${item.price} 星砂兑换</button>
                ${canUseDream ? `<button type="button" class="is-use" data-use-dream="${esc(item.id)}">立即使用</button>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  // 查看当前浏览器真实订单，旧版记录以历史信息单列。
  function renderOrdersView() {
    const legacy = commerceSave.legacyPayments?.orders ?? [];
    return `
      <div class="commerce-section-head"><h3>微信支付订单</h3>
        ${apiBase ? '<button type="button" class="commerce-action-btn compact" data-check-orders>查询订单</button>' : ''}
      </div>
      ${paymentState.orders.length === 0 ? '<div class="commerce-empty">此浏览器暂无可查看的微信支付订单。</div>' :
        `<div class="commerce-order-list">${paymentState.orders.map(order => {
          const status = order.status === 'paid' ? (order.delivered ? '已发放' : '待发放') :
            order.status === 'closed' ? '已关闭' : order.status === 'refund' ? '退款处理中' :
            order.canScan ? '待支付' : '待查询';
          return `<article class="commerce-order-row">
            <div><strong>${esc(order.productName)} · ${esc(formatYuan(order.amountFen))}</strong>
              <small>单号 ${esc(order.orderNo)}</small>
              ${Number.isInteger(order.payerAmountFen) && order.payerAmountFen !== order.amountFen
                ? `<small>微信实付 ${esc(formatYuan(order.payerAmountFen))}</small>` : ''}</div>
            <div class="commerce-order-side"><span class="order-badge">${status}</span>
              ${order.canScan ? `<button type="button" class="commerce-action-btn compact" data-resume-order="${esc(order.orderNo)}">继续支付</button>` : ''}
            </div>
          </article>`;
        }).join('')}</div>`}
      ${legacy.length ? `<div class="commerce-section-head"><h3>旧版收银记录</h3><span>付款未经核验</span></div>
        <div class="commerce-order-list">${legacy.map(order => `<article class="commerce-order-row">
          <div><strong>${esc(order.productName)}${order.amountFen === null ? '' : ` · ${esc(formatYuan(order.amountFen))}`}</strong>
            <small>单号 ${esc(order.orderNo)}</small></div></article>`).join('')}</div>` : ''}
    `;
  }

  // 从受信支付服务显示订单二维码或等待查询状态，关闭后仍可恢复订单。
  function renderCheckoutOverlay() {
    const box = $('#commerce-checkout');
    dialog.classList.toggle('has-checkout-open', Boolean(activeOrder));
    $('#commerce-body').inert = Boolean(activeOrder);
    $('.commerce-tabs').inert = Boolean(activeOrder);
    $('.commerce-head').inert = Boolean(activeOrder);
    box.hidden = !activeOrder;
    if (!activeOrder) {
      box.replaceChildren();
      return;
    }
    const { orderNo, productName, amountFen, canScan, status } = activeOrder;
    const price = formatPriceParts(amountFen);
    box.innerHTML = `
      <div class="checkout-sheet">
        <header class="checkout-head">
          <h3 id="checkout-modal-title">${esc(productName)}</h3>
          <button type="button" class="commerce-close is-sm" data-close-checkout aria-label="关闭收银台">×</button>
        </header>
        <div class="checkout-split-stage">
          ${canScan ? `<div class="checkout-qr-pod">
            <img src="${esc(apiBase)}/orders/${esc(orderNo)}/qr" alt="微信支付二维码" width="162" height="162" referrerpolicy="no-referrer">
            <span>用另一台设备打开微信扫一扫</span>
          </div>` : `<div class="checkout-qr-pod">${status === 'paid' ? '已确认付款，等待存档发放' : '暂未取得可扫描的二维码'}</div>`}
          <div class="checkout-detail-col">
            <div class="checkout-price-hero"><div>
              <small>应付金额（人民币）</small>
              <div class="checkout-big-amount"><em>¥</em>${price.yuan}<span>.${price.cents}</span></div>
            </div></div>
            <div class="checkout-meta-strip">
              <span>收款方 ${esc(JIUMIAO_MERCHANT.companyName)}</span>
              <span>单号 <code>${esc(orderNo)}</code></span>
            </div>
            <p class="checkout-help">付款权益发放至当前浏览器，请保留网站数据。</p>
            <div class="checkout-actions">
              <button type="button" class="checkout-confirm-btn" data-check-payment>查询支付状态</button>
              <button type="button" class="checkout-cancel-btn" data-close-checkout>返回商城</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  // 更新商城余额、支付状态与当前分类。
  function render() {
    const { survivorSave, rewardSave } = readStates();
    $('#commerce-bones').textContent = num(survivorSave.bones);
    $('#commerce-stardust').textContent = num(rewardSave.stardust);
    const availability = $('#commerce-payment-state');
    availability.textContent = paymentReady ? '' : '微信扫码支付暂不可用。';
    availability.hidden = paymentReady;
    for (const btn of dialog.querySelectorAll('[data-store-tab]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.storeTab === selectedTab));
    }
    const body = $('#commerce-body');
    if (selectedTab === 'bundles') body.innerHTML = renderBundlesView();
    else if (selectedTab === 'upgrade') body.innerHTML = renderUpgradeView(survivorSave);
    else if (selectedTab === 'items') body.innerHTML = renderItemsView(survivorSave, rewardSave);
    else body.innerHTML = renderOrdersView();

    renderCheckoutOverlay();
  }

  // 免费商城的读、改、写统一在共享库存锁内执行。
  function handleWalletAction(button) {
    const dailyBtn = button.closest('[data-claim-daily]');
    if (dailyBtn) {
      const { survivorSave, rewardSave } = readStates();
      const res = claimDailySupply({ commerceSave, survivorSave, rewardSave });
      if (!res.ok) {
        if (res.alreadyClaimed) render();
        flashStatus(res.reason);
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      flashStatus(`✦ 签到成功（连签 ${res.streak} 天）· 已发放：${res.summary}`);
      return;
    }
    const starPassBtn = button.closest('[data-claim-starpass]');
    if (starPassBtn) {
      const { survivorSave, rewardSave } = readStates();
      const res = claimStarPassDaily({ commerceSave, survivorSave, rewardSave });
      if (!res.ok) {
        if (res.alreadyClaimed) render();
        flashStatus(res.reason);
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      flashStatus(`👑 星旅月卡今日津贴到账（剩余 ${res.daysLeft} 天）：${res.summary}`);
      return;
    }
    const vipBtn = button.closest('[data-claim-vip]');
    if (vipBtn) {
      const { survivorSave, rewardSave } = readStates();
      const res = claimVipMilestone({ commerceSave, survivorSave, rewardSave, tierId: vipBtn.dataset.claimVip });
      if (!res.ok) {
        if (res.alreadyClaimed) render();
        flashStatus(res.reason);
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      flashStatus(`♛ 已领取「${res.tier.badge}」累充回馈：${res.summary}`);
      return;
    }
    // 办理技能升级与角色解锁。
    const smartBtn = button.closest('[data-smart-upgrade]');
    if (smartBtn) {
      const { survivorSave, rewardSave } = readStates();
      const target = META_UPGRADES
        .filter(m => (survivorSave.meta[m.id] || 0) < m.max)
        .sort((a, b) => metaCost(a.id, survivorSave.meta[a.id] || 0) - metaCost(b.id, survivorSave.meta[b.id] || 0))[0];
      if (!target) return;
      const res = buyMeta(survivorSave, target.id);
      if (!res.ok) {
        flashStatus(res.reason);
        $('#commerce-body').scrollTop = 0;
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      flashStatus(`⚡ 已将「${target.name}」强化至 Lv.${res.level}！`);
      return;
    }
    const metaBtn = button.closest('[data-upgrade-meta]');
    if (metaBtn) {
      const { survivorSave, rewardSave } = readStates();
      const id = metaBtn.dataset.upgradeMeta;
      const res = buyMeta(survivorSave, id);
      if (!res.ok) {
        flashStatus(res.reason);
        $('#commerce-body').scrollTop = 0;
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      const name = META_UPGRADES.find(m => m.id === id)?.name || id;
      flashStatus(`强化成功！「${name}」已升至 Lv.${res.level}。`);
      return;
    }
    const heroBtn = button.closest('[data-unlock-hero]');
    if (heroBtn) {
      const { survivorSave, rewardSave } = readStates();
      const id = heroBtn.dataset.unlockHero;
      const res = unlockCharacter(survivorSave, id);
      if (!res.ok) {
        flashStatus(res.reason);
        $('#commerce-body').scrollTop = 0;
        return;
      }
      survivorSave.selectedCharacter = id;
      saveStates({ survivorSave, rewardSave });
      render();
      const hero = CHARACTERS.find(h => h.id === id);
      flashStatus(`✦ ${hero?.name || '新伙伴'}已唤醒并设为出战角色！`);
      return;
    }

    // 办理游戏货币兑换和道具使用。
    const buyTac = button.closest('[data-buy-tactical]');
    if (buyTac) {
      const { survivorSave, rewardSave } = readStates();
      const res = purchaseTacticalItem({
        commerceSave,
        survivorSave,
        rewardSave,
        itemId: buyTac.dataset.buyTactical,
        currency: buyTac.dataset.currency,
      });
      if (!res.ok) {
        flashStatus(res.reason);
        if (res.shortage === 'bones') { selectedTab = 'upgrade'; render(); }
        $('#commerce-body').scrollTop = 0;
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      const item = SURVIVOR_TACTICAL_ITEMS.find(i => i.id === res.itemId);
      flashStatus(`已兑换「${item?.name}」，当前持有 ×${res.amount}。`);
      return;
    }
    const useTac = button.closest('[data-use-tactical]');
    if (useTac) {
      const id = useTac.dataset.useTactical;
      if (onUseSurvivorItem?.(id)) {
        dialog.close();
      } else {
        flashStatus('当前不在可施放战术道具的星海战局中（每日试炼禁用道具）。');
      }
      return;
    }
    const buyDream = button.closest('[data-buy-dream]');
    if (buyDream) {
      const { survivorSave, rewardSave } = readStates();
      const id = buyDream.dataset.buyDream;
      const res = purchaseRewardItem(rewardSave, id);
      if (!res.ok) {
        flashStatus(res.reason);
        $('#commerce-body').scrollTop = 0;
        return;
      }
      saveStates({ survivorSave, rewardSave });
      render();
      const item = REWARD_ITEMS.find(i => i.id === id);
      flashStatus(`已兑换「${item?.name}」×1，已放入随身邮包。`);
      return;
    }
    const useDream = button.closest('[data-use-dream]');
    if (useDream) {
      const id = useDream.dataset.useDream;
      if (onUseDreamItem?.(id)) {
        dialog.close();
      } else {
        flashStatus('当前状态无需消耗该解谜道具，已为你保留在邮包中。');
      }
    }
  }

  dialog.addEventListener('click', async event => {
    // 通过遮罩或关闭按钮返回商城，订单仍可在当前浏览器继续。
    if (event.target === $('#commerce-checkout')) {
      closeCheckout();
      return;
    }
    if (event.target.closest('.commerce-close:not([data-close-checkout])')) {
      dialog.close();
      return;
    }
    if (event.target.closest('[data-close-checkout]')) {
      closeCheckout();
      return;
    }
    const tabBtn = event.target.closest('[data-store-tab]');
    if (tabBtn) {
      selectedTab = tabBtn.dataset.storeTab;
      activeOrder = null;
      stopPolling();
      flashStatus('');
      render();
      $('#commerce-body').scrollTop = 0;
      return;
    }
    const buyProd = event.target.closest('[data-buy-product]');
    if (buyProd) {
      await initiateCheckout(buyProd.dataset.buyProduct);
      $('[data-close-checkout]')?.focus();
      return;
    }
    const resumeBtn = event.target.closest('[data-resume-order]');
    if (resumeBtn && paymentState.active?.orderNo === resumeBtn.dataset.resumeOrder) {
      activeOrder = paymentState.active;
      renderCheckoutOverlay();
      $('[data-close-checkout]')?.focus();
      startOrderPolling();
      return;
    }
    if (event.target.closest('[data-check-payment], [data-check-orders]')) {
      await checkPayment();
      return;
    }

    const action = event.target.closest('[data-claim-daily], [data-claim-starpass], [data-claim-vip], [data-smart-upgrade], [data-upgrade-meta], [data-unlock-hero], [data-buy-tactical], [data-use-tactical], [data-buy-dream], [data-use-dream]');
    if (!action) return;
    // 排队期间用户可能关闭商城，此时停止原操作。
    const apply = () => { if (dialog.open && !activeOrder) handleWalletAction(action); };
    if (navigator.locks) await navigator.locks.request(WALLET_MUTATION_LOCK, apply);
    else apply();
  });

  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape' && activeOrder) {
      event.preventDefault();
      closeCheckout();
    }
  });

  dialog.addEventListener('close', () => {
    stopPolling();
    activeOrder = null;
    dialog.classList.remove('has-checkout-open');
    queueMicrotask(() => onClose?.());
  });

  window.addEventListener('storage', handlePaidStorage);
  void restorePaidOnStart();

  return {
    // 按需检查支付能力与待处理原单，游戏打开时无需访问支付服务。
    open(tab = 'bundles') {
      selectedTab = ['bundles', 'upgrade', 'items', 'orders'].includes(tab) ? tab : 'bundles';
      activeOrder = null;
      flashStatus('');
      render();
      $('#commerce-body').scrollTop = 0;
      if (onOpen) onOpen('#commerce-dialog');
      else if (!dialog.open) dialog.showModal();
      void openPaymentSession();
    },
    // 读取两端共用的商城存档。
    getSave() {
      commerceSave = loadCommerceSave();
      return commerceSave;
    },
    // 支付不可用时，仅展示可领的免费补给提示。
    hasStarterPromo() {
      commerceSave = loadCommerceSave();
      const badge = getStorePromoBadge(commerceSave);
      return badge === '惠' && !paymentReady ? '' : badge;
    },
    // 游戏奖励变化后刷新已开启的商城。
    refresh() {
      if (dialog.open) render();
    },
    // 关闭已打开的商城。
    close() {
      if (dialog.open) dialog.close();
    },
    // 清理计时查询和商城节点。
    destroy() {
      stopPolling();
      window.removeEventListener('storage', handlePaidStorage);
      dialog.remove();
    },
  };
}

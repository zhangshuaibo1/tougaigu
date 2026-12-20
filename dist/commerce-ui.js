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
import { getSailingGalleonBrimAnthem, getTripleAqueductHairpinCanticle, getMirrorBeaconAnkletSonnet, getConservatoryBelvedereWatchBallad, getCarillonBargeFobLyric, getSundialColonnadeStudOde, getHarpBridgeLapelPsalm, getHarborGateLapelChanty, getPendulumTowerCollarVerse, getWindchimeRotundaBeltRhyme, getPostalAirshipLapelAnthem, getAmphitheaterShellCollarCantata, getHourglassBelfryBeltSonnet, getPlanetariumDomePocketBallad, getSextantArchwayFlankSong, getChronographPavilionEpauletteOde, getCompassRotundaEpauletteLay, getOrreryPavilionCrownSonnet, getPlanisphereBridgeClaspAnthem, getMeridianObservatoryClaspOde, getArmillaryGateClaspVerse, getEquatorialRotundaBuckleSonnet, getEclipticBridgeClaspAnthem, getAzimuthPavilionCuffBallad, getQuadrantArchwayBuckleLyric, getSolsticeDomeCombCantata, getEquinoxBelfryClaspPsalm, getHeliometerPavilionBroochSong, getOctantRotundaStudOde, getAlidadeBelvedereSpurChanty, getNocturnalArchRosetteRhyme, getTriquetrumPavilionClaspSonnet, getTorquetumBridgeTasselVerse, getDioptraPavilionAgraffeSong, getVolvelleRotundaPendantOde, getEquatoriumDomeRosetteCanticle, getTellurionArchHairpinHymn, getCosmolabeBelvedereMedallionBallad, getAnalemmaArchwayDropPsalm, getAstrometerPavilionClaspLyric, getUranometerRotundaPinChant, getSelenometerPavilionStudSong, getClinometerBelfryBarretteOde, getScaphePavilionBuckleHymn, getHorologiumRotundaPinVerse, getParallacticonDomePinCanticle, getGoniometerArchwayCrestBallad, getCollimatorBelvedereAgraffeSonnet, getCoelostatRotundaDropPsalm, getSiderostatPavilionRosetteOde, getHeliostatBelfryClaspChant, getZenithSectorTowerDropSong, getPyrheliometerRotundaClaspOde, getBolometerPavilionStudVerse, getActinometerArchwayClaspHymn, getCoronagraphDomePinCanticle, getHelioscopeBelfryBeadBallad, getPolarimeterBelvederePlumeSonnet, getInterferometerBridgePinPsalm, getBlinkComparatorPavilionBuckleOde, getSpectroheliographRotundaRingCanticle, getNephelometerPavilionStudBallad, getMicrodensitometerBelfryClaspHymn, getSpectrophotometerDomeClaspSonnet, getPhotoheliographArchwayPinChant, getAstrographBelvedereHairpinAnthem, getRadiometerRotundaClaspOde, getMagnetographPavilionBadgeVerse, getHeliomicrometerBelfryClaspHymn, getPyrgeometerBelvedereBadgeCanticle, getAethrioscopeRotundaClaspSonnet, getCyanometerPavilionClaspOde, getDiaphanometerArchwayClaspChant, getDrosometerPavilionStudBallad, getAtmometerBelfryBucklePsalm, getEriometerDomePinAnthem, getKoniscopeRotundaDropVerse, getScintillometerPavilionBeadHymn, getPhotochronographBelfryBuckleOde, getNephoscopeBelvedereClaspCanticle, getSelenographRotundaClaspSonnet, getAstromicrometerPavilionClaspOde, getBarographBelfryClaspSonnet, getAnemographBelvedereClaspCanticle, getHygrographRotundaClaspSonnet, getThermographPavilionClaspOde, getPluviographBelfryClaspSonnet, getActinographBelvedereClaspCanticle, getSolarigraphRotundaClaspSonnet, getAlbedometerPavilionClaspOde, getPyranometerBelfryClaspSonnet, getCeilometerBelvedereClaspCanticle, getTransmissometerRotundaClaspSonnet, getLuxmeterPavilionClaspOde, getOzonographBelfryClaspSonnet, getAerosolmeterBelvedereClaspCanticle, getPsychrometerRotundaClaspSonnet, getEvaporimeterPavilionClaspOde, getBarocyclonometerBelfryClaspSonnet, getElectrometerBelvedereClaspCanticle, getKeraunographRotundaClaspSonnet, getMeteorospectrographPavilionClaspOde, getAuroragraphBelfryClaspSonnet, getMagnetometerBelvedereClaspCanticle, getIonographRotundaClaspSonnet, getCoronameterPavilionClaspOde, getSpectropolarimeterBelfryClaspSonnet, getRefractometerBelvedereClaspCanticle, getPyrheliographRotundaClaspSonnet, getInterferographPavilionClaspOde, getBolidegraphBelfryClaspSonnet, getZodiacographBelvedereClaspCanticle, getTellurographRotundaClaspSonnet, getSelenopolarimeterPavilionClaspOde, getHeliopolarigraphBelfryClaspSonnet, getCosmographBelvedereClaspCanticle, getEchellegraphRotundaClaspSonnet, getAstropolarimeterPavilionClaspOde, getZeemanographBelfryClaspSonnet, getChronomicrometerBelvedereClaspCanticle, getHeliometrographRotundaClaspSonnet, getDopplerographPavilionClaspOde, getEtalonographBelfryClaspSonnet, getChromospherographBelvedereClaspCanticle, getAberratographRotundaClaspSonnet, getNutatographPavilionClaspOde, getLibratographBelfryClaspSonnet, getPrecessiographBelvedereClaspCanticle, getOccultographRotundaClaspSonnet, getGranulographPavilionClaspOde, getFaculographBelfryClaspSonnet, getAsteroseismographBelvedereClaspCanticle, getAstroluminographRotundaClaspSonnet, getSpiculographPavilionClaspOde, getHeliotachographBelfryClaspSonnet, getAstrotachographBelvedereClaspCanticle, getCoronascopographRotundaClaspSonnet, getPhotopolarigraphPavilionClaspOde, getPlageographBelfryClaspSonnet, getSelenotachographBelvedereClaspCanticle, getAstrogoniometerRotundaClaspSonnet, getJubileeDawnVoyagerRank, getStarlightCollectorRank, getWardrobeTailorRank, getFestivalRelicRank } from './dream-story.js';
const PAYMENT_RECOVERY_KEY = 'tougaigu.payment-recovery.v1';
// 将动态数据转义后再写入商城模板。
const esc = val => String(val ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 用当前中文界面格式呈现整数数量。
const num = n => Math.floor(Number(n) || 0).toLocaleString('zh-CN');

// 将商品发放明细渲染为紧凑列表。
function renderChipPills(grants) {
  return listGrantChips(grants)
    .map(chip => `<span class="grant-chip is-${esc(chip.tone)}" data-grant-chip-pill="${esc(chip.label)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听罗盘两百卅一吟与礼遇说明"><i>${esc(chip.icon)}</i>${esc(chip.label)}</span>`)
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
  canUseSurvivorItem,
  onRequireAuth,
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
        <h2 id="commerce-title" data-commerce-heading="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星帆两百十五颂与破晓远航勋阶">星海补给商城</h2>
        <small class="commerce-brand-badge" data-commerce-brand-badge="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听子午两百卅四歌">子午两百卅四歌</small>
        <small class="commerce-brand-milestone" data-commerce-jubilee-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听行星两百五十章">行星两百五十章</small>
        <small class="commerce-brand-offline" data-commerce-offline-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听视差两百六十章">视差两百六十章</small>
        <small class="commerce-brand-direct" data-commerce-direct-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉两百七十三咏">干涉两百七十三咏</small>
        <small class="commerce-brand-astro" data-commerce-astro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天照两百八十颂">天照两百八十颂</small>
        <small class="commerce-brand-droso" data-commerce-droso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听夜露两百八十八谣">夜露两百八十八谣</small>
        <small class="commerce-brand-erio" data-commerce-erio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听衍射两百九十颂">衍射两百九十颂</small>
      </div>
      <div class="commerce-wallets" aria-label="当前账户余额">
        <span class="commerce-pill is-bone" data-wallet-pill="bones" tabindex="0" role="button" style="cursor:pointer" title="轻触查看骨片用途与当前双端储蓄">✦ <b id="commerce-bones">0</b> <small>骨片</small></span>
        <span class="commerce-pill is-star" data-wallet-pill="stardust" tabindex="0" role="button" style="cursor:pointer" title="轻触查看星砂用途与当前邮包储蓄">★ <b id="commerce-stardust">0</b> <small>星砂</small></span>
        <small class="commerce-wallet-hint" data-commerce-wallet-hint="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听八分两百四十三辞">八分两百四十三辞</small>
        <small class="commerce-wallet-lock" data-commerce-wallet-lock="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听三球两百五十一颂">三球两百五十一颂</small>
        <small class="commerce-wallet-persist" data-commerce-wallet-persist="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听视差两百六十章">视差两百六十章</small>
        <small class="commerce-wallet-nocap" data-commerce-wallet-nocap="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉两百七十三咏">干涉两百七十三咏</small>
        <small class="commerce-wallet-astro" data-commerce-wallet-astro="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天照两百八十颂">天照两百八十颂</small>
        <small class="commerce-wallet-atmo" data-commerce-wallet-atmo="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蒸散两百八十九咏">蒸散两百八十九咏</small>
      </div>
      <button type="button" class="commerce-close" aria-label="关闭星海商城">×</button>
    </header>
    <nav class="commerce-tabs" aria-label="商城分类">
      <button type="button" data-store-tab="bundles" aria-pressed="true">超值礼包</button>
      <button type="button" data-store-tab="upgrade" aria-pressed="false">骨片强化</button>
      <button type="button" data-store-tab="items" aria-pressed="false">星砂道具</button>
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

  // 顶栏短章首次渲染时移动到当前分类的乐章集，保留原事件委托。
  const headerVerses = [...dialog.querySelectorAll('.commerce-head small[data-verse]')];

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

  // 仅向服务端提交商品和待核对价格；游客点击付费购买时先唤起登录/注册门禁。
  async function initiateCheckout(productId) {
    if (!paymentReady || paymentBusy) return;
    const product = getCommerceProduct(productId);
    if (!product) return;
    if (typeof onRequireAuth === 'function' && !onRequireAuth(productId, selectedTab)) return;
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
          if (['PRODUCT_LIMIT', 'PRICE_CHANGED', 'INVALID_ORDER', 'PREPAY_REJECTED', 'ACCOUNT_AUTH_REQUIRED'].includes(error.message)) {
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
        ACCOUNT_AUTH_REQUIRED: '充值前请先在「快乐biubiubiu」点击「登录」注册或登录星海账号，支付资产将永久绑定至您的账户。',
      };
      if (error.message === 'ACCOUNT_AUTH_REQUIRED' && typeof onRequireAuth === 'function' && !onRequireAuth(productId, selectedTab)) {
        return;
      }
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
          <span class="commerce-tag" data-commerce-card-tag="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听望海两百十八歌与首充礼遇说明">${esc(soldOut ? '已享首充礼' : grants?.firstBonusApplied && product.firstDouble ? '✦ 首充双倍生效中' : product.tag)}</span>
          <small class="commerce-card-merchant" data-commerce-card-merchant="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听夜晷两百四十五韵">夜晷两百四十五韵</small>
          <small class="commerce-card-nofee" data-commerce-card-nofee="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听定天两百六十三咏">定天两百六十三咏</small>
          <strong class="commerce-price" data-commerce-card-price="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听贝台两百廿六歌与礼包单价明细">${esc(product.priceLabel)}</strong>
        </div>
        <h3 data-commerce-card-title="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听望海两百十八歌与礼包发放清单">${esc(product.name)}</h3>
        <p class="commerce-sub" data-commerce-card-sub="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听望海两百十八歌与破晓远航勋阶">${esc(product.subtitle)}</p>
        <div class="commerce-chip-group">${chipsHtml}</div>
        <small class="commerce-card-sync" data-commerce-card-sync="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听象限两百卅九吟">象限两百卅九吟</small>
        <small class="commerce-card-vip" data-commerce-card-vip="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听璇玑两百四十九颂">璇玑两百四十九颂</small>
        <small class="commerce-card-perm" data-commerce-card-perm="${esc(product.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听天图两百五十五咏">天图两百五十五咏</small>
        <small class="commerce-card-crosstab" data-commerce-card-crosstab="${esc(product.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微热两百六十八辞">微热两百六十八辞</small>
        <small class="commerce-card-atomic" data-commerce-card-atomic="${esc(product.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微密两百七十七咏">微密两百七十七咏</small>
        <small class="commerce-card-diaphano" data-commerce-card-diaphano="${esc(product.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透光两百八十七辞">透光两百八十七辞</small>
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
            <span class="welfare-badge" data-daily-welfare-badge="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星帆两百十五颂与每日星礼连签回响">✦ 每日免费星海签到 · 连签 ${daily.streak} 天</span>
            <small class="welfare-free-pill" data-daily-free-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听简仪两百四十七章">简仪两百四十七章</small>
            <small class="welfare-streak-keep" data-daily-keep-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听定天两百六十三咏">定天两百六十三咏</small>
            <small data-daily-entry-title="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星摆两百廿三辞与今日补给明细">${esc(daily.entry.title)}</small>
          </div>
          <div class="daily-cycle-track">
            ${DAILY_SUPPLY_CYCLE.map(step => {
              const state = step.day < daily.cycleDay || (step.day === daily.cycleDay && daily.claimedToday)
                ? 'done'
                : (step.day === daily.cycleDay ? 'today' : '');
              return `<span class="daily-step ${state} ${step.milestone ? 'is-mile' : ''}" data-daily-step-day="${step.day}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星盘两百卅三颂与第 ${step.day} 日签到奖励">D${step.day}</span>`;
            }).join('')}
          </div>
          <span class="welfare-streak-pill" data-daily-streak-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浑天两百卅五章与连签星程记录">连签第 ${daily.streak} 日星程</span>
          <div class="commerce-chip-group compact">${renderChipPills(daily.grants)}</div>
          <small class="welfare-reset-note" data-daily-reset-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听象限两百卅九吟与每日零点刷新规则">每日零点刷新 · 断签不扣已得奖励</small>
          <small class="welfare-cycle-note" data-daily-cycle-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听日迹两百五十三咏">日迹两百五十三咏</small>
          <small class="welfare-shared-note" data-daily-shared-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听碗晷两百五十八咏">碗晷两百五十八咏</small>
          <small class="welfare-offline-note" data-daily-offline-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微热两百六十八辞">微热两百六十八辞</small>
          <small class="welfare-atomic-note" data-daily-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微密两百七十七咏">微密两百七十七咏</small>
          <small class="welfare-helio-note" data-daily-helio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测微两百八十三咏">测微两百八十三咏</small>
          <small class="welfare-chrono-note" data-daily-chrono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照计两百九十三辞">照计两百九十三辞</small>
          <small class="welfare-baro-note" data-daily-baro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气压两百九十七章">气压两百九十七章</small>
          <small class="welfare-pluvio-note" data-daily-pluvio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听雨量三百零一章">雨量三百零一章</small>
          <small class="welfare-pyrano-note" data-daily-pyrano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听总辐三百零五章">总辐三百零五章</small>
          <small class="welfare-ozono-note" data-daily-ozono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听臭氧三百零九章">臭氧三百零九章</small>
          <small class="welfare-barocyclo-note" data-daily-barocyclo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气旋三百十三章">气旋三百十三章</small>
          <small class="welfare-aurora-note" data-daily-aurora-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听极光三百十七章">极光三百十七章</small>
          <small class="welfare-spectropolar-note" data-daily-spectropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏谱三百二十一章">偏谱三百二十一章</small>
          <small class="welfare-bolideg-note" data-daily-bolideg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流火三百二十五章">流火三百二十五章</small>
          <small class="welfare-heliopolar-note" data-daily-heliopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日偏三百二十九章">日偏三百二十九章</small>
          <small class="welfare-zeemanog-note" data-daily-zeemanog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁裂三百三十三章">磁裂三百三十三章</small>
          <small class="welfare-etalonog-note" data-daily-etalonog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听叠镜三百三十七章">叠镜三百三十七章</small>
          <small class="welfare-libratog-note" data-daily-libratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听平动三百四十一章">平动三百四十一章</small>
          <small class="welfare-faculog-note" data-daily-faculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光斑三百四十五章">光斑三百四十五章</small>
          <small class="welfare-heliotach-note" data-daily-heliotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日速三百四十九章">日速三百四十九章</small>
          <small class="welfare-plageog-note" data-daily-plageog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听谱斑三百五十三章">谱斑三百五十三章</small>
          <button type="button" class="welfare-claim-btn" data-claim-daily ${daily.claimedToday ? 'disabled' : ''}>
            ${daily.claimedToday ? '今日免费补给已签收 ✓（明日继续）' : `免费领取今日星礼（${daily.entry.title}）`}
          </button>
        </article>

        <article class="welfare-card is-vip">
          <div class="welfare-top">
            <span class="welfare-badge is-gold" data-vip-welfare-badge="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星帆两百十五颂与摘星典藏勋阶">♛ ${esc(vip.activeBadge)}</span>
            <small class="welfare-vip-pill" data-vip-verify-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听简仪两百四十七章">简仪两百四十七章</small>
            <small class="welfare-vip-nocap" data-vip-nodecay-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微热两百六十八辞">微热两百六十八辞</small>
            <small data-vip-progress-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听灯港两百廿二谣与贵宾累充进度">累计核销订单金额 <b>${esc(formatYuan(vip.totalPaidFen))}</b>${vip.nextTier ? ` · 距下一档差 ${esc(formatYuan(vip.nextTier.thresholdFen - vip.totalPaidFen))}` : ' · 已满阶 ✓'}</small>
          </div>
          <div class="vip-bar-track" data-vip-bar-track="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浑仪两百卅二辞与贵宾累充进度条"><i style="width:${vipRatio}%"></i></div>
          <small class="vip-benefit-note" data-vip-benefit-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听赤道两百卅六辞与贵宾永久累计说明">核销金额永久累计 · 跨季保留</small>
          <small class="vip-multi-note" data-vip-multi-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听日迹两百五十三咏">日迹两百五十三咏</small>
          <small class="vip-shared-note" data-vip-shared-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听定天两百六十三咏">定天两百六十三咏</small>
          <small class="vip-instant-note" data-vip-instant-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听观日两百七十一歌">观日两百七十一歌</small>
          <small class="vip-atomic-note" data-vip-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微密两百七十七咏">微密两百七十七咏</small>
          <small class="vip-pyrgeo-note" data-vip-pyrgeo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听长波两百八十四章">长波两百八十四章</small>
          <small class="vip-chrono-note" data-vip-chrono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照计两百九十三辞">照计两百九十三辞</small>
          <small class="vip-baro-note" data-vip-baro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气压两百九十七章">气压两百九十七章</small>
          <small class="vip-pluvio-note" data-vip-pluvio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听雨量三百零一章">雨量三百零一章</small>
          <small class="vip-pyrano-note" data-vip-pyrano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听总辐三百零五章">总辐三百零五章</small>
          <small class="vip-ozono-note" data-vip-ozono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听臭氧三百零九章">臭氧三百零九章</small>
          <small class="vip-barocyclo-note" data-vip-barocyclo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气旋三百十三章">气旋三百十三章</small>
          <small class="vip-aurora-note" data-vip-aurora-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听极光三百十七章">极光三百十七章</small>
          <small class="vip-spectropolar-note" data-vip-spectropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏谱三百二十一章">偏谱三百二十一章</small>
          <small class="vip-bolideg-note" data-vip-bolideg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流火三百二十五章">流火三百二十五章</small>
          <small class="vip-heliopolar-note" data-vip-heliopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日偏三百二十九章">日偏三百二十九章</small>
          <small class="vip-zeemanog-note" data-vip-zeemanog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁裂三百三十三章">磁裂三百三十三章</small>
          <small class="vip-etalonog-note" data-vip-etalonog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听叠镜三百三十七章">叠镜三百三十七章</small>
          <small class="vip-libratog-note" data-vip-libratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听平动三百四十一章">平动三百四十一章</small>
          <small class="vip-faculog-note" data-vip-faculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光斑三百四十五章">光斑三百四十五章</small>
          <small class="vip-heliotach-note" data-vip-heliotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日速三百四十九章">日速三百四十九章</small>
          <small class="vip-plageog-note" data-vip-plageog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听谱斑三百五十三章">谱斑三百五十三章</small>
          <div class="vip-tier-list">
            ${vip.tiers.map(tier => `
              <div class="vip-tier-pill ${tier.claimed ? 'is-claimed' : tier.claimable ? 'is-ready' : ''}" title="${esc(summarizeGrants(tier.grants))}">
                <div>
                  <b data-vip-tier-title="${esc(tier.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星摆两百廿三辞与贵宾里程碑档位">${esc(tier.badge.split(' ')[0])} · ${esc(formatYuan(tier.thresholdFen))}</b>
                  <small data-vip-tier-grants="${esc(tier.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星摆两百廿三辞与里程碑礼遇明细">${esc(summarizeGrants(tier.grants))}</small>
                  <small class="vip-tier-sync" data-vip-tier-note="${esc(tier.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听二分两百四十一颂">二分两百四十一颂</small>
                  <small class="vip-tier-perm" data-vip-tier-perm="${esc(tier.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听碗晷两百五十八咏">碗晷两百五十八咏</small>
                  <small class="vip-tier-direct" data-vip-tier-direct="${esc(tier.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听观日两百七十一歌">观日两百七十一歌</small>
                  <small class="vip-tier-magneto" data-vip-tier-magneto="${esc(tier.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁像两百八十二辞">磁像两百八十二辞</small>
                  <small class="vip-tier-scint" data-vip-tier-scint="${esc(tier.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪烁两百九十二吟">闪烁两百九十二吟</small>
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
            <span class="starpass-emblem" data-starpass-emblem="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浮虹两百十六咏与皇冠星宠伴飞特权">♛ ${esc(STAR_PASS_SPEC.tag)}</span>
            ${pass.active
              ? `<span class="starpass-days-pill" data-starpass-status="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浮虹两百十六咏与星旅月卡余期">✦ 月卡生效中 · 剩余 <b>${pass.daysLeft}</b> 天（至 ${esc(pass.untilKey)}）</span>`
              : '<span class="starpass-days-pill is-idle" data-starpass-status="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浮虹两百十六咏与星旅月卡特权">双端通用 · 皇冠九喵星宠伴飞特权</span>'}
            <small class="starpass-shared-pill" data-starpass-shared-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听简仪两百四十七章">简仪两百四十七章</small>
            <small class="starpass-norenew-pill" data-starpass-norenew-pill="0" tabindex="0" role="button" style="cursor:pointer" title="聆听导星两百六十四颂">单次购买，不自动续费</small>
            <small class="starpass-spec-pill" data-starpass-spec-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听分光两百七十八吟">分光两百七十八吟</small>
            <small class="starpass-erio-pill" data-starpass-erio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听衍射两百九十颂">衍射两百九十颂</small>
          </div>
          <h3 data-starpass-heading="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浮虹两百十六咏与裁云巧匠勋阶">${esc(STAR_PASS_SPEC.name)}</h3>
          <p data-starpass-subtitle="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与双端星旅礼遇">${esc(STAR_PASS_SPEC.subtitle)}</p>
          <div class="starpass-rewards-dual">
            <div><small data-starpass-imm-label="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听风铃两百廿四吟与月卡立得礼遇">开通/续期立得：</small><div class="commerce-chip-group compact">${renderChipPills(pass.immediateGrants)}</div><small class="starpass-imm-note" data-starpass-imm-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听照准两百四十四吟">照准两百四十四吟</small><small class="starpass-imm-perm" data-starpass-imm-perm="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听导星两百六十四颂">导星两百六十四颂</small><small class="starpass-imm-magneto" data-starpass-imm-magneto="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁像两百八十二辞">磁像两百八十二辞</small></div>
            <div><small data-starpass-daily-label="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听风铃两百廿四吟与月卡每日津贴">连续30天每日领：</small><div class="commerce-chip-group compact">${renderChipPills(pass.dailyGrants)}</div><small class="starpass-daily-note" data-starpass-daily-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听照准两百四十四吟">照准两百四十四吟</small><small class="starpass-daily-perm" data-starpass-daily-perm="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测日两百六十七颂">测日两百六十七颂</small><small class="starpass-daily-koni" data-starpass-daily-koni="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听霞彩两百九十一歌">霞彩两百九十一歌</small></div>
          </div>
          <small class="starpass-pet-note" data-starpass-pet-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听量日两百四十二歌与皇冠星宠伴飞说明">生效期间皇冠九喵星宠双端全程伴飞</small>
          <small class="starpass-vip-note" data-starpass-vip-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听碗晷两百五十八咏">碗晷两百五十八咏</small>
          <small class="starpass-chrono-note" data-starpass-chrono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照计两百九十三辞">照计两百九十三辞</small>
        </div>
        <div class="starpass-actions">
          <small class="starpass-cycle-note" data-starpass-cycle-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听浑天两百卅五章">浑天两百卅五章</small>
          <small class="starpass-extend-note" data-starpass-extend-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听日迹两百五十三咏">日迹两百五十三咏</small>
          ${pass.active ? `
            <button type="button" class="welfare-claim-btn" data-claim-starpass ${pass.claimedToday ? 'disabled' : ''}>
              ${pass.claimedToday ? '今日月卡津贴已领 ✓' : '领取今日月卡津贴 ✦'}
            </button>
          ` : ''}
          <button type="button" class="commerce-buy-btn is-pass" data-buy-product="${esc(STAR_PASS_SPEC.id)}" ${paymentReady ? '' : 'disabled'}>
            <span>${pass.active ? `续期 30 天 · ${STAR_PASS_SPEC.priceLabel}` : `开通 · ${STAR_PASS_SPEC.priceLabel}`}</span>
          </button>
          <small class="starpass-buy-note" data-starpass-buy-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听照准两百四十四吟">照准两百四十四吟</small>
          <small class="starpass-offline-note" data-starpass-offline-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听测角两百六十一歌">测角两百六十一歌</small>
          <small class="starpass-crosstab-note" data-starpass-crosstab-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测日两百六十七颂">测日两百六十七颂</small>
          <small class="starpass-atomic-note" data-starpass-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪比两百七十四颂">闪比两百七十四颂</small>
          <small class="starpass-droso-note" data-starpass-droso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听夜露两百八十八谣">夜露两百八十八谣</small>
          <small class="starpass-baro-note" data-starpass-baro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气压两百九十七章">气压两百九十七章</small>
          <small class="starpass-pluvio-note" data-starpass-pluvio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听雨量三百零一章">雨量三百零一章</small>
          <small class="starpass-pyrano-note" data-starpass-pyrano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听总辐三百零五章">总辐三百零五章</small>
          <small class="starpass-ozono-note" data-starpass-ozono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听臭氧三百零九章">臭氧三百零九章</small>
          <small class="starpass-barocyclo-note" data-starpass-barocyclo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听气旋三百十三章">气旋三百十三章</small>
          <small class="starpass-aurora-note" data-starpass-aurora-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听极光三百十七章">极光三百十七章</small>
          <small class="starpass-spectropolar-note" data-starpass-spectropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏谱三百二十一章">偏谱三百二十一章</small>
          <small class="starpass-bolideg-note" data-starpass-bolideg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流火三百二十五章">流火三百二十五章</small>
          <small class="starpass-heliopolar-note" data-starpass-heliopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日偏三百二十九章">日偏三百二十九章</small>
          <small class="starpass-zeemanog-note" data-starpass-zeemanog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁裂三百三十三章">磁裂三百三十三章</small>
          <small class="starpass-etalonog-note" data-starpass-etalonog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听叠镜三百三十七章">叠镜三百三十七章</small>
          <small class="starpass-libratog-note" data-starpass-libratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听平动三百四十一章">平动三百四十一章</small>
          <small class="starpass-faculog-note" data-starpass-faculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光斑三百四十五章">光斑三百四十五章</small>
          <small class="starpass-heliotach-note" data-starpass-heliotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日速三百四十九章">日速三百四十九章</small>
          <small class="starpass-plageog-note" data-starpass-plageog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听谱斑三百五十三章">谱斑三百五十三章</small>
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
      <div class="commerce-section-head">
        <h3 data-bundles-sec-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星盘两百卅三颂与破晓星旅精选礼包">破晓星旅精选礼包</h3>
        <small class="commerce-bundles-note" data-bundles-double-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听经仪两百卅八谣与精选礼包首充礼遇">首充双倍 · 骨片星砂同享</small>
        <small class="commerce-bundles-vip" data-bundles-vip-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听璇玑两百四十九颂">璇玑两百四十九颂</small>
        <small class="commerce-bundles-flex" data-bundles-flex-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听天图两百五十五咏">天图两百五十五咏</small>
        <small class="commerce-bundles-perm" data-bundles-perm-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光化两百六十九咏">光化两百六十九咏</small>
        <small class="commerce-bundles-atomic" data-bundles-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪比两百七十四颂">闪比两百七十四颂</small>
        <small class="commerce-bundles-pyrgeo" data-bundles-pyrgeo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听长波两百八十四章">长波两百八十四章</small>
        <small class="commerce-bundles-nepho" data-bundles-nepho-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云镜两百九十四章">云镜两百九十四章</small>
        <small class="commerce-bundles-anemo" data-bundles-anemo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听风速两百九十八章">风速两百九十八章</small>
        <small class="commerce-bundles-actino" data-bundles-actino-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日射三百零二章">日射三百零二章</small>
        <small class="commerce-bundles-ceilo" data-bundles-ceilo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云高三百零六章">云高三百零六章</small>
        <small class="commerce-bundles-aerosol" data-bundles-aerosol-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微粒三百一十章">微粒三百一十章</small>
        <small class="commerce-bundles-electro" data-bundles-electro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电位三百十四章">电位三百十四章</small>
        <small class="commerce-bundles-magnetom" data-bundles-magnetom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地磁三百十八章">地磁三百十八章</small>
        <small class="commerce-bundles-refractom" data-bundles-refractom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听折光三百二十二章">折光三百二十二章</small>
        <small class="commerce-bundles-zodiacog" data-bundles-zodiacog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听黄光三百二十六章">黄光三百二十六章</small>
        <small class="commerce-bundles-cosmog" data-bundles-cosmog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听寰象三百三十章">寰象三百三十章</small>
        <small class="commerce-bundles-chronomicrom" data-bundles-chronomicrom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听时微三百三十四章">时微三百三十四章</small>
        <small class="commerce-bundles-chromospherog" data-bundles-chromospherog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听色球三百三十八章">色球三百三十八章</small>
        <small class="commerce-bundles-precessiog" data-bundles-precessiog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听岁差三百四十二章">岁差三百四十二章</small>
        <small class="commerce-bundles-asteroseismog" data-bundles-asteroseismog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星震三百四十六章">星震三百四十六章</small>
        <small class="commerce-bundles-astrotach" data-bundles-astrotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星速三百五十章整五十里程碑">星速三百五十章整五十里程碑</small>
        <small class="commerce-bundles-selenotach" data-bundles-selenotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月速三百五十四章">月速三百五十四章</small>
        <span data-bundles-sec-meta="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听星盘两百卅三颂与双端共享特权">双端通用 · 即刻入账</span>
      </div>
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
        <h3 data-commerce-sec-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与骨片补给纪要">骨片直充补给（首充双倍）</h3>
        <small class="commerce-bones-note" data-bones-double-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听经仪两百卅八谣与骨片直充首购加赠">各档独立首充翻倍</small>
        <small class="commerce-bones-instant" data-bones-instant-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听窥衡两百四十八吟">窥衡两百四十八吟</small>
        <small class="commerce-bones-carry" data-bones-carry-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听天图两百五十五咏">天图两百五十五咏</small>
        <small class="commerce-bones-direct" data-bones-direct-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天顶两百六十六歌">天顶两百六十六歌</small>
        <small class="commerce-bones-atomic" data-bones-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日像两百七十五章">日像两百七十五章</small>
        <small class="commerce-bones-aethrio" data-bones-aethrio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听晴空两百八十五吟">晴空两百八十五吟</small>
        <small class="commerce-bones-astromic" data-bones-astromic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星距两百九十六章">星距两百九十六章</small>
        <small class="commerce-bones-thermo" data-bones-thermo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听温度三百章">温度三百章</small>
        <small class="commerce-bones-albedo" data-bones-albedo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听反照三百零四章">反照三百零四章</small>
        <small class="commerce-bones-lux" data-bones-lux-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照度三百零八章">照度三百零八章</small>
        <small class="commerce-bones-evapori" data-bones-evapori-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蒸发三百十二章">蒸发三百十二章</small>
        <small class="commerce-bones-meteorospec" data-bones-meteorospec-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流谱三百十六章">流谱三百十六章</small>
        <small class="commerce-bones-coronam" data-bones-coronam-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕度三百二十章">冕度三百二十章</small>
        <small class="commerce-bones-interferog" data-bones-interferog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉三百二十四章">干涉三百二十四章</small>
        <small class="commerce-bones-selenopolar" data-bones-selenopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月偏三百二十八章">月偏三百二十八章</small>
        <small class="commerce-bones-astropolar" data-bones-astropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星偏三百三十二章">星偏三百三十二章</small>
        <small class="commerce-bones-dopplerog" data-bones-dopplerog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听频移三百三十六章">频移三百三十六章</small>
        <small class="commerce-bones-nutatog" data-bones-nutatog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听章动三百四十章">章动三百四十章</small>
        <small class="commerce-bones-granulog" data-bones-granulog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听米粒三百四十四章">米粒三百四十四章</small>
        <small class="commerce-bones-spiculog" data-bones-spiculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听针流三百四十八章">针流三百四十八章</small>
        <small class="commerce-bones-photopolar" data-bones-photopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光偏三百五十二章">光偏三百五十二章</small>
        <span data-commerce-sec-meta="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与当前骨片储蓄">当前余额：<b>${num(survivorSave.bones)}</b> 骨片</span>
      </div>
      <div class="commerce-grid is-two">${bonePacks.map(renderProductCard).join('')}</div>

      <div class="commerce-section-head">
        <h3 data-commerce-sec-head="1" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与骨骼工坊纪要">《快乐biubiubiu》骨骼工坊 · 永久技能直升</h3>
        <span class="commerce-workshop-note" data-workshop-sync-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听赤道两百卅六辞与永久强化存档说明">存档永久生效 · 无局数衰减</span>
        <small class="commerce-workshop-smart" data-workshop-smart-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听行星两百五十章">行星两百五十章</small>
        <small class="commerce-workshop-instant" data-workshop-instant-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听视差两百六十章">视差两百六十章</small>
        <small class="commerce-workshop-nofee" data-workshop-nofee-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测日两百六十七颂">测日两百六十七颂</small>
        <small class="commerce-workshop-atomic" data-workshop-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日像两百七十五章">日像两百七十五章</small>
        <small class="commerce-workshop-helio" data-workshop-helio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测微两百八十三咏">测微两百八十三咏</small>
        <small class="commerce-workshop-nepho" data-workshop-nepho-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云镜两百九十四章">云镜两百九十四章</small>
        <small class="commerce-workshop-anemo" data-workshop-anemo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听风速两百九十八章">风速两百九十八章</small>
        <small class="commerce-workshop-actino" data-workshop-actino-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日射三百零二章">日射三百零二章</small>
        <small class="commerce-workshop-ceilo" data-workshop-ceilo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云高三百零六章">云高三百零六章</small>
        <small class="commerce-workshop-aerosol" data-workshop-aerosol-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微粒三百一十章">微粒三百一十章</small>
        <small class="commerce-workshop-electro" data-workshop-electro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电位三百十四章">电位三百十四章</small>
        <small class="commerce-workshop-magnetom" data-workshop-magnetom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地磁三百十八章">地磁三百十八章</small>
        <small class="commerce-workshop-refractom" data-workshop-refractom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听折光三百二十二章">折光三百二十二章</small>
        <small class="commerce-workshop-zodiacog" data-workshop-zodiacog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听黄光三百二十六章">黄光三百二十六章</small>
        <small class="commerce-workshop-cosmog" data-workshop-cosmog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听寰象三百三十章">寰象三百三十章</small>
        <small class="commerce-workshop-chronomicrom" data-workshop-chronomicrom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听时微三百三十四章">时微三百三十四章</small>
        <small class="commerce-workshop-chromospherog" data-workshop-chromospherog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听色球三百三十八章">色球三百三十八章</small>
        <small class="commerce-workshop-precessiog" data-workshop-precessiog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听岁差三百四十二章">岁差三百四十二章</small>
        <small class="commerce-workshop-asteroseismog" data-workshop-asteroseismog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星震三百四十六章">星震三百四十六章</small>
        <small class="commerce-workshop-astrotach" data-workshop-astrotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星速三百五十章">星速三百五十章</small>
        <small class="commerce-workshop-selenotach" data-workshop-selenotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月速三百五十四章">月速三百五十四章</small>
        <button type="button" class="commerce-quick-btn" data-smart-upgrade ${allMaxed ? 'disabled' : ''}>
          ${allMaxed ? '全部永久技能已满级 ✓' : `一键智能强化（${cheapest.name} · ${num(quickCost)} 骨片）`}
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
                <b style="color:${esc(item.color)};cursor:pointer" data-skill-card-name="${esc(item.id)}" tabindex="0" role="button" title="轻触聆听乐舫两百十九吟与天赋强化详情">${esc(item.name)}</b>
                <small class="commerce-skill-cap" data-skill-card-cap="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听三尺两百四十六颂">三尺两百四十六颂</small>
                <small class="commerce-skill-nolvloss" data-skill-card-nolvloss="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听导星两百六十四颂">导星两百六十四颂</small>
                <small class="commerce-skill-nocd" data-skill-card-nocd="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日冕两百七十章">日冕两百七十章</small>
                <span data-skill-card-level="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听乐舫两百十九吟与天赋等级进度">Lv.${lvl} / ${item.max}</span>
              </div>
              <p data-skill-card-desc="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听乐舫两百十九吟与双端成长寄语">${esc(item.description)}</p>
              <div class="commerce-skill-pips" data-skill-card-pips="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浑仪两百卅二辞与天赋成长刻度">${Array.from({ length: item.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div>
              <small class="commerce-skill-sync" data-skill-card-sync="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听至日两百四十曲">至日两百四十曲</small>
              <small class="commerce-skill-refund" data-skill-card-persist="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听万象两百五十二谣">万象两百五十二谣</small>
              <small class="commerce-skill-trial" data-skill-card-trial="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听倾角两百五十七颂与每日试炼同步加成说明">每日试炼不生效</small>
              <small class="commerce-skill-atomic" data-skill-card-atomic="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日照两百七十九辞">日照两百七十九辞</small>
              <small class="commerce-skill-pyrgeo" data-skill-card-pyrgeo="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听长波两百八十四章">长波两百八十四章</small>
              <button type="button" class="commerce-action-btn" data-upgrade-meta="${esc(item.id)}" ${full ? 'disabled' : ''}>
                ${full ? '已满级 ✓' : survivorSave.bones >= cost ? `升级至 Lv.${lvl + 1}（${num(cost)} 骨片）` : `骨片不足 · 需 ${num(cost)}`}
              </button>
            </article>
          `;
        }).join('')}
      </div>

      <div class="commerce-section-head">
        <h3 data-commerce-sec-head="2" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与星际伙伴名录">星际伙伴快速唤醒</h3>
        <small class="commerce-hero-note" data-hero-roster-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听黄道两百卅七颂与伙伴专属武技说明">自带专属初始武技 · 解锁即永久参战</small>
        <small class="commerce-hero-free" data-hero-roster-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听倾角两百五十七颂">倾角两百五十七颂</small>
        <small class="commerce-hero-perm" data-hero-perm-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光化两百六十九咏">光化两百六十九咏</small>
        <small class="commerce-hero-atomic" data-hero-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听散射两百七十六谣">散射两百七十六谣</small>
        <small class="commerce-hero-cyano" data-hero-cyano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蔚蓝两百八十六颂">蔚蓝两百八十六颂</small>
        <small class="commerce-hero-seleno" data-heroes-seleno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月测两百九十五章">月测两百九十五章</small>
        <small class="commerce-hero-hygro" data-heroes-hygro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听湿度两百九十九章">湿度两百九十九章</small>
        <small class="commerce-hero-solari" data-heroes-solari-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日曝三百零三章">日曝三百零三章</small>
        <small class="commerce-hero-transmisso" data-heroes-transmisso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透射三百零七章">透射三百零七章</small>
        <small class="commerce-hero-psychro" data-heroes-psychro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干湿三百十一章">干湿三百十一章</small>
        <small class="commerce-hero-kerauno" data-heroes-kerauno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听远雷三百十五章">远雷三百十五章</small>
        <small class="commerce-hero-iono" data-heroes-iono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电离三百十九章">电离三百十九章</small>
        <small class="commerce-hero-pyrheliog" data-heroes-pyrheliog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听银射三百二十三章">银射三百二十三章</small>
        <small class="commerce-hero-tellurog" data-heroes-tellurog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地流三百二十七章">地流三百二十七章</small>
        <small class="commerce-hero-echelleg" data-heroes-echelleg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听阶谱三百三十一章">阶谱三百三十一章</small>
        <small class="commerce-hero-heliometrog" data-heroes-heliometrog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日径三百三十五章">日径三百三十五章</small>
        <small class="commerce-hero-aberratog" data-heroes-aberratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听行差三百三十九章">行差三百三十九章</small>
        <small class="commerce-hero-occultog" data-heroes-occultog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听掩星三百四十三章">掩星三百四十三章</small>
        <small class="commerce-hero-astroluminog" data-heroes-astroluminog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星度三百四十七章">星度三百四十七章</small>
        <small class="commerce-hero-coronascop" data-heroes-coronascop-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕巡三百五十一章">冕巡三百五十一章</small>
        <small class="commerce-hero-astrogoniom" data-heroes-astrogoniom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星角三百五十五章">星角三百五十五章</small>
        <span data-commerce-sec-meta="2" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与伙伴唤醒进度">已唤醒 ${survivorSave.unlockedCharacters.length} / ${CHARACTERS.length}</span>
      </div>
      <div class="commerce-hero-row">
        ${CHARACTERS.filter(h => h.unlockCost > 0).map(hero => {
          const unlocked = survivorSave.unlockedCharacters.includes(hero.id);
          return `
            <div class="commerce-hero-chip ${unlocked ? 'is-owned' : ''}">
              <div>
                <strong data-hero-chip-title="${esc(hero.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听灯港两百廿二谣与星际伙伴档案">${esc(hero.name)} · ${esc(hero.title)}</strong>
                <small data-hero-chip-desc="${esc(hero.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听灯港两百廿二谣与伙伴唤醒指引">${esc(hero.description)}</small>
                <small class="commerce-hero-sync" data-hero-chip-sync="${esc(hero.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听二分两百四十一颂">二分两百四十一颂</small>
                <small class="commerce-hero-weapon" data-hero-chip-weapon="${esc(hero.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听窥衡两百四十八吟">窥衡两百四十八吟</small>
                <small class="commerce-hero-meta" data-hero-chip-meta="${esc(hero.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听倾角两百五十七颂">倾角两百五十七颂</small>
                <small class="commerce-hero-offline" data-hero-chip-offline="${esc(hero.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日冕两百七十章">日冕两百七十章</small>
                <small class="commerce-hero-radio" data-hero-chip-radio="${esc(hero.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听辐射两百八十一歌">辐射两百八十一歌</small>
                <small class="commerce-hero-atmo" data-hero-chip-atmo="${esc(hero.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蒸散两百八十九咏">蒸散两百八十九咏</small>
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
        <h3 data-commerce-sec-head="3" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与星砂补给纪要">星砂直充补给（首充双倍）</h3>
        <small class="commerce-stardust-note" data-stardust-double-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听经仪两百卅八谣与星砂直充双端通用">双端奇物战术通用</small>
        <small class="commerce-stardust-instant" data-stardust-instant-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听窥衡两百四十八吟">窥衡两百四十八吟</small>
        <small class="commerce-stardust-carry" data-stardust-carry-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听望月两百五十六歌">望月两百五十六歌</small>
        <small class="commerce-stardust-direct" data-stardust-direct-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光化两百六十九咏">光化两百六十九咏</small>
        <small class="commerce-stardust-atomic" data-stardust-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听散射两百七十六谣">散射两百七十六谣</small>
        <small class="commerce-stardust-aethrio" data-stardust-aethrio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听晴空两百八十五吟">晴空两百八十五吟</small>
        <small class="commerce-stardust-astromic" data-stardust-astromic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星距两百九十六章">星距两百九十六章</small>
        <small class="commerce-stardust-thermo" data-stardust-thermo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听温度三百章">温度三百章</small>
        <small class="commerce-stardust-albedo" data-stardust-albedo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听反照三百零四章">反照三百零四章</small>
        <small class="commerce-stardust-lux" data-stardust-lux-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照度三百零八章">照度三百零八章</small>
        <small class="commerce-stardust-evapori" data-stardust-evapori-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蒸发三百十二章">蒸发三百十二章</small>
        <small class="commerce-stardust-meteorospec" data-stardust-meteorospec-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流谱三百十六章">流谱三百十六章</small>
        <small class="commerce-stardust-coronam" data-stardust-coronam-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕度三百二十章">冕度三百二十章</small>
        <small class="commerce-stardust-interferog" data-stardust-interferog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉三百二十四章">干涉三百二十四章</small>
        <small class="commerce-stardust-selenopolar" data-stardust-selenopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月偏三百二十八章">月偏三百二十八章</small>
        <small class="commerce-stardust-astropolar" data-stardust-astropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星偏三百三十二章">星偏三百三十二章</small>
        <small class="commerce-stardust-dopplerog" data-stardust-dopplerog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听频移三百三十六章">频移三百三十六章</small>
        <small class="commerce-stardust-nutatog" data-stardust-nutatog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听章动三百四十章">章动三百四十章</small>
        <small class="commerce-stardust-granulog" data-stardust-granulog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听米粒三百四十四章">米粒三百四十四章</small>
        <small class="commerce-stardust-spiculog" data-stardust-spiculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听针流三百四十八章">针流三百四十八章</small>
        <small class="commerce-stardust-photopolar" data-stardust-photopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光偏三百五十二章">光偏三百五十二章</small>
        <span data-commerce-sec-meta="3" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与星砂储蓄进度">当前余额：<b>${num(rewardSave.stardust)}</b> 星砂</span>
      </div>
      <div class="commerce-grid is-two">${stardustPacks.map(renderProductCard).join('')}</div>

      <div class="commerce-section-head">
        <h3 data-commerce-sec-head="4" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与战术道具名录">《快乐biubiubiu》星海战术道具（冒险 / 无尽模式可用）</h3>
        <small class="commerce-tactical-note" data-tactical-sync-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听黄道两百卅七颂">黄道两百卅七颂</small>
        <small class="commerce-tactical-trial" data-tactical-trial-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听三球两百五十一颂与每日试炼公平禁用说明">试炼禁用保公平</small>
        <small class="commerce-tactical-dual" data-tactical-dual-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听望月两百五十六歌">望月两百五十六歌</small>
        <small class="commerce-tactical-atomic" data-tactical-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日像两百七十五章">日像两百七十五章</small>
        <small class="commerce-tactical-aethrio" data-tactical-aethrio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听晴空两百八十五吟">晴空两百八十五吟</small>
        <small class="commerce-tactical-seleno" data-tactical-seleno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月测两百九十五章">月测两百九十五章</small>
        <small class="commerce-tactical-hygro" data-tactical-hygro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听湿度两百九十九章">湿度两百九十九章</small>
        <small class="commerce-tactical-solari" data-tactical-solari-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日曝三百零三章">日曝三百零三章</small>
        <small class="commerce-tactical-transmisso" data-tactical-transmisso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透射三百零七章">透射三百零七章</small>
        <small class="commerce-tactical-psychro" data-tactical-psychro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干湿三百十一章">干湿三百十一章</small>
        <small class="commerce-tactical-kerauno" data-tactical-kerauno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听远雷三百十五章">远雷三百十五章</small>
        <small class="commerce-tactical-iono" data-tactical-iono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电离三百十九章">电离三百十九章</small>
        <small class="commerce-tactical-pyrheliog" data-tactical-pyrheliog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听银射三百二十三章">银射三百二十三章</small>
        <small class="commerce-tactical-tellurog" data-tactical-tellurog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地流三百二十七章">地流三百二十七章</small>
        <small class="commerce-tactical-echelleg" data-tactical-echelleg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听阶谱三百三十一章">阶谱三百三十一章</small>
        <small class="commerce-tactical-heliometrog" data-tactical-heliometrog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日径三百三十五章">日径三百三十五章</small>
        <small class="commerce-tactical-aberratog" data-tactical-aberratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听行差三百三十九章">行差三百三十九章</small>
        <small class="commerce-tactical-occultog" data-tactical-occultog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听掩星三百四十三章">掩星三百四十三章</small>
        <small class="commerce-tactical-astroluminog" data-tactical-astroluminog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星度三百四十七章">星度三百四十七章</small>
        <small class="commerce-tactical-coronascop" data-tactical-coronascop-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕巡三百五十一章">冕巡三百五十一章</small>
        <small class="commerce-tactical-astrogoniom" data-tactical-astrogoniom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星角三百五十五章">星角三百五十五章</small>
        <span data-commerce-sec-meta="4" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与双币兑换说明">支持骨片或星砂双币兑换</span>
      </div>
      <div class="commerce-item-grid">
        ${SURVIVOR_TACTICAL_ITEMS.map(item => {
          const count = commerceSave.survivorItems[item.id] || 0;
          const canUseNow = gameId === 'survivor' && item.id !== 'revive_ankh' && count > 0 && Boolean(onUseSurvivorItem) && canUseSurvivorItem?.();
          return `
            <article class="commerce-item-card">
              <div class="commerce-item-head">
                <span class="commerce-item-icon" style="color:${esc(item.color)};cursor:pointer" data-tactical-item-icon="${esc(item.id)}" tabindex="0" role="button" title="轻触聆听日晷两百二十颂与战术道具徽记">${esc(item.icon)}</span>
                <div>
                  <h4 data-tactical-item-title="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听日晷两百二十颂与战术道具库存">${esc(item.name)} <b>×${count}</b></h4>
                  <small data-tactical-item-badge="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天时两百卅韵与战术道具快捷键">${esc(item.badge)} · 快捷键 [${esc(item.keyHint)}]</small>
                  <small class="commerce-tactical-mode" data-tactical-item-mode="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听三尺两百四十六颂">三尺两百四十六颂</small>
                  <small class="commerce-tactical-nocd" data-tactical-item-nocd="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听定日两百六十五吟">定日两百六十五吟</small>
                </div>
              </div>
              <p data-tactical-item-desc="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听日晷两百二十颂与双币兑换指南">${esc(item.desc)}</p>
              <small class="commerce-tactical-sync" data-tactical-item-sync="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听至日两百四十曲">至日两百四十曲</small>
              <small class="commerce-tactical-persist" data-tactical-item-persist="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听万象两百五十二谣">万象两百五十二谣</small>
              <small class="commerce-tactical-key" data-tactical-item-hotkey="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听测角两百六十一歌">测角两百六十一歌</small>
              <small class="commerce-tactical-offline" data-tactical-item-offline="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏振两百七十二吟">偏振两百七十二吟</small>
              <small class="commerce-tactical-radio" data-tactical-item-radio="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听辐射两百八十一歌">辐射两百八十一歌</small>
              <small class="commerce-tactical-koni" data-tactical-item-koni="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听霞彩两百九十一歌">霞彩两百九十一歌</small>
              <div class="commerce-item-btns">
                <button type="button" data-buy-tactical="${esc(item.id)}" data-currency="bones">${item.bonePrice} 骨片兑换</button>
                <button type="button" data-buy-tactical="${esc(item.id)}" data-currency="stardust">${item.stardustPrice} 星砂兑换</button>
                ${canUseNow ? `<button type="button" class="is-use" data-use-tactical="${esc(item.id)}">回到战场施放</button>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="commerce-section-head">
        <h3 data-commerce-sec-head="5" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与主线解谜奇物">《掀起你的头盖骨》主线解谜道具</h3>
        <small class="commerce-dream-note" data-dream-pouch-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听黄道两百卅七颂">黄道两百卅七颂</small>
        <small class="commerce-dream-safe" data-dream-safe-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听三球两百五十一颂">三球两百五十一颂</small>
        <small class="commerce-dream-festival" data-dream-festival-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听望月两百五十六歌">望月两百五十六歌</small>
        <small class="commerce-dream-nocd" data-dream-nocd-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天顶两百六十六歌">天顶两百六十六歌</small>
        <small class="commerce-dream-atomic" data-dream-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听散射两百七十六谣">散射两百七十六谣</small>
        <small class="commerce-dream-cyano" data-dream-cyano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蔚蓝两百八十六颂">蔚蓝两百八十六颂</small>
        <small class="commerce-dream-seleno" data-dream-seleno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月测两百九十五章">月测两百九十五章</small>
        <small class="commerce-dream-hygro" data-dream-hygro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听湿度两百九十九章">湿度两百九十九章</small>
        <small class="commerce-dream-solari" data-dream-solari-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日曝三百零三章">日曝三百零三章</small>
        <small class="commerce-dream-transmisso" data-dream-transmisso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透射三百零七章">透射三百零七章</small>
        <small class="commerce-dream-psychro" data-dream-psychro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干湿三百十一章">干湿三百十一章</small>
        <small class="commerce-dream-kerauno" data-dream-kerauno-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听远雷三百十五章">远雷三百十五章</small>
        <small class="commerce-dream-iono" data-dream-iono-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电离三百十九章">电离三百十九章</small>
        <small class="commerce-dream-pyrheliog" data-dream-pyrheliog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听银射三百二十三章">银射三百二十三章</small>
        <small class="commerce-dream-tellurog" data-dream-tellurog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地流三百二十七章">地流三百二十七章</small>
        <small class="commerce-dream-echelleg" data-dream-echelleg-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听阶谱三百三十一章">阶谱三百三十一章</small>
        <small class="commerce-dream-heliometrog" data-dream-heliometrog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日径三百三十五章">日径三百三十五章</small>
        <small class="commerce-dream-aberratog" data-dream-aberratog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听行差三百三十九章">行差三百三十九章</small>
        <small class="commerce-dream-occultog" data-dream-occultog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听掩星三百四十三章">掩星三百四十三章</small>
        <small class="commerce-dream-astroluminog" data-dream-astroluminog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星度三百四十七章">星度三百四十七章</small>
        <small class="commerce-dream-coronascop" data-dream-coronascop-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕巡三百五十一章">冕巡三百五十一章</small>
        <small class="commerce-dream-astrogoniom" data-dream-astrogoniom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星角三百五十五章">星角三百五十五章</small>
        <span data-commerce-sec-meta="5" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听折镜两百十七辞与随身邮包互通说明">与顶部「礼物」随身邮包实时互通</span>
      </div>
      <div class="commerce-item-grid is-three">
        ${REWARD_ITEMS.map(item => {
          const count = rewardSave.inventory?.[item.id] || 0;
          const canUseDream = gameId === 'dream' && count > 0 && Boolean(onUseDreamItem);
          return `
            <article class="commerce-item-card">
              <div class="commerce-item-head">
                <span data-dream-item-icon="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer;display:inline-flex" title="轻触聆听天时两百卅韵与解谜奇物图鉴"><img src="./assets/reward-${esc(item.id)}.svg" alt="" width="42" height="42"></span>
                <div>
                  <h4 data-dream-item-title="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天琴两百廿一章与解谜道具库存">${esc(item.name)} <b>×${count}</b></h4>
                  <small data-dream-item-price="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天琴两百廿一章与星砂兑换说明">${item.price} 星砂兑换</small>
                  <small class="commerce-dream-mode" data-dream-item-mode="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听三尺两百四十六颂">三尺两百四十六颂</small>
                  <small class="commerce-dream-instant" data-dream-item-instant="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听定日两百六十五吟">定日两百六十五吟</small>
                </div>
              </div>
              <p data-dream-item-desc="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天琴两百廿一章与随身邮包互通寄语">${esc(item.desc)}</p>
              <small class="commerce-dream-sync" data-dream-item-sync="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听至日两百四十曲">至日两百四十曲</small>
              <small class="commerce-dream-persist" data-dream-item-persist="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听万象两百五十二谣">万象两百五十二谣</small>
              <small class="commerce-dream-pouch" data-dream-item-pouch="${esc(item.id)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听测角两百六十一歌">测角两百六十一歌</small>
              <small class="commerce-dream-offline" data-dream-item-offline="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏振两百七十二吟">偏振两百七十二吟</small>
              <small class="commerce-dream-radio" data-dream-item-radio="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听辐射两百八十一歌">辐射两百八十一歌</small>
              <small class="commerce-dream-koni" data-dream-item-koni="${esc(item.id)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听霞彩两百九十一歌">霞彩两百九十一歌</small>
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
      <div class="commerce-section-head"><h3 data-orders-sec-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听风铃两百廿四吟与订单核销说明">微信支付订单</h3>
        <span class="commerce-orders-hint" data-orders-refresh-hint="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听子午两百卅四歌与本地存档核验提示">本地浏览存档实时校验</span>
        <small class="commerce-orders-merchant" data-orders-merchant-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听八分两百四十三辞">八分两百四十三辞</small>
        <small class="commerce-orders-recovery" data-orders-recovery-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听行星两百五十章">行星两百五十章</small>
        <small class="commerce-orders-local" data-orders-local-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听时计两百五十九辞">时计两百五十九辞</small>
        <small class="commerce-orders-helio" data-orders-helio-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听测微两百八十三咏">测微两百八十三咏</small>
        <small class="commerce-orders-idemp" data-orders-idemp-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天顶两百六十六歌">天顶两百六十六歌</small>
        <small class="commerce-orders-atomic" data-orders-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪比两百七十四颂">闪比两百七十四颂</small>
        <small class="commerce-orders-nepho" data-orders-nepho-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云镜两百九十四章">云镜两百九十四章</small>
        <small class="commerce-orders-anemo" data-orders-anemo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听风速两百九十八章">风速两百九十八章</small>
        <small class="commerce-orders-actino" data-orders-actino-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日射三百零二章">日射三百零二章</small>
        <small class="commerce-orders-ceilo" data-orders-ceilo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听云高三百零六章">云高三百零六章</small>
        <small class="commerce-orders-aerosol" data-orders-aerosol-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听微粒三百一十章">微粒三百一十章</small>
        <small class="commerce-orders-electro" data-orders-electro-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听电位三百十四章">电位三百十四章</small>
        <small class="commerce-orders-magnetom" data-orders-magnetom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听地磁三百十八章">地磁三百十八章</small>
        <small class="commerce-orders-refractom" data-orders-refractom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听折光三百二十二章">折光三百二十二章</small>
        <small class="commerce-orders-zodiacog" data-orders-zodiacog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听黄光三百二十六章">黄光三百二十六章</small>
        <small class="commerce-orders-cosmog" data-orders-cosmog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听寰象三百三十章">寰象三百三十章</small>
        <small class="commerce-orders-chronomicrom" data-orders-chronomicrom-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听时微三百三十四章">时微三百三十四章</small>
        <small class="commerce-orders-chromospherog" data-orders-chromospherog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听色球三百三十八章">色球三百三十八章</small>
        <small class="commerce-orders-precessiog" data-orders-precessiog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听岁差三百四十二章">岁差三百四十二章</small>
        <small class="commerce-orders-asteroseismog" data-orders-asteroseismog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星震三百四十六章">星震三百四十六章</small>
        <small class="commerce-orders-astrotach" data-orders-astrotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星速三百五十章">星速三百五十章</small>
        <small class="commerce-orders-selenotach" data-orders-selenotach-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月速三百五十四章">月速三百五十四章</small>
        ${apiBase ? '<button type="button" class="commerce-action-btn compact" data-check-orders>查询订单</button>' : ''}
      </div>
      ${paymentState.orders.length === 0 ? '<div class="commerce-empty" data-orders-empty-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听飞艇两百廿五颂与订单存档说明">此浏览器暂无可查看的微信支付订单。</div>' :
        `<div class="commerce-order-list">${paymentState.orders.map(order => {
          const status = order.status === 'paid' ? (order.delivered ? '已发放' : '待发放') :
            order.status === 'closed' ? '已关闭' : order.status === 'refund' ? '退款处理中' :
            order.canScan ? '待支付' : '待查询';
          return `<article class="commerce-order-row">
            <div><strong data-order-row-title="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听飞艇两百廿五颂与订单商品摘要">${esc(order.productName)} · ${esc(formatYuan(order.amountFen))}</strong>
              <small data-order-row-orderno="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天时两百卅韵与微信订单编号">单号 ${esc(order.orderNo)}</small>
              <small class="commerce-order-sync" data-order-row-sync="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听象限两百卅九吟">象限两百卅九吟</small>
              <small class="commerce-order-vip" data-order-row-vip="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听星等两百五十四吟">星等两百五十四吟</small>
              <small class="commerce-order-snap" data-order-row-snap="${esc(order.orderNo)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日照两百七十九辞">日照两百七十九辞</small>
              <small class="commerce-order-scint" data-order-row-scint="${esc(order.orderNo)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪烁两百九十二吟">闪烁两百九十二吟</small>
              ${Number.isInteger(order.payerAmountFen) && order.payerAmountFen !== order.amountFen
                ? `<small data-order-row-payer="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听罗盘两百卅一吟与微信实付金额">微信实付 ${esc(formatYuan(order.payerAmountFen))}</small>` : ''}</div>
            <div class="commerce-order-side"><span class="order-badge" data-order-row-status="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听飞艇两百廿五颂与订单核销状态">${status}</span>
              <small class="commerce-order-side-note" data-order-side-note="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听八分两百四十三辞">八分两百四十三辞</small>
              <small class="commerce-order-resume-note" data-order-side-keep="${esc(order.orderNo)}" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听时计两百五十九辞">时计两百五十九辞</small>
              <small class="commerce-order-nofee-note" data-order-side-nofee="${esc(order.orderNo)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听偏振两百七十二吟">偏振两百七十二吟</small>
              <small class="commerce-order-diaphano" data-order-side-diaphano="${esc(order.orderNo)}" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透光两百八十七辞">透光两百八十七辞</small>
              ${order.canScan ? `<button type="button" class="commerce-action-btn compact" data-resume-order="${esc(order.orderNo)}">继续支付</button>` : ''}
            </div>
          </article>`;
        }).join('')}</div>`}
      ${legacy.length ? `<div class="commerce-section-head"><h3 data-orders-legacy-head="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天象两百廿八吟与旧版收银记录说明">旧版收银记录</h3><span data-orders-legacy-badge="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听六分两百廿九歌与旧版记录核验说明">付款未经核验</span></div>
        <div class="commerce-order-list">${legacy.map(order => `<article class="commerce-order-row">
          <div><strong data-orders-legacy-title="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听六分两百廿九歌与旧版订单项目摘要">${esc(order.productName)}${order.amountFen === null ? '' : ` · ${esc(formatYuan(order.amountFen))}`}</strong>
            <small data-orders-legacy-orderno="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听六分两百廿九歌与旧版订单编号说明">单号 ${esc(order.orderNo)}</small>
            <small class="commerce-legacy-note" data-orders-legacy-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听二分两百四十一颂与历史归档说明">历史本地归档记录</small>
            <small class="commerce-legacy-safe" data-orders-legacy-safe="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听时计两百五十九辞">时计两百五十九辞</small>
            <small class="commerce-legacy-snap" data-orders-legacy-snap="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日照两百七十九辞">日照两百七十九辞</small>
            <small class="commerce-legacy-diaphano" data-orders-legacy-diaphano="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听透光两百八十七辞">透光两百八十七辞</small></div></article>`).join('')}</div>` : ''}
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
          <h3 id="checkout-modal-title" data-checkout-title="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听贝台两百廿六歌与订单权益摘要">${esc(productName)}</h3>
          <small class="checkout-head-badge" data-checkout-head-badge="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听夜晷两百四十五韵">夜晷两百四十五韵</small>
          <small class="checkout-head-direct" data-checkout-head-direct="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听准直两百六十二吟">准直两百六十二吟</small>
          <small class="checkout-head-manual" data-checkout-head-manual="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听观日两百七十一歌">观日两百七十一歌</small>
          <small class="checkout-head-astro" data-checkout-head-astro="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听天照两百八十颂">天照两百八十颂</small>
          <small class="checkout-head-erio" data-checkout-head-erio="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听衍射两百九十颂">衍射两百九十颂</small>
          <button type="button" class="commerce-close is-sm" data-close-checkout aria-label="关闭收银台">×</button>
        </header>
        <div class="checkout-split-stage">
          ${canScan ? `<div class="checkout-qr-pod">
            <span data-checkout-qr-img="0" tabindex="0" role="button" style="cursor:pointer;display:inline-flex" title="轻触聆听浑仪两百卅二辞与微信扫码核销说明"><img src="${esc(apiBase)}/orders/${esc(orderNo)}/qr" alt="微信支付二维码" width="162" height="162" referrerpolicy="no-referrer"></span>
            <span data-checkout-scan-hint="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听沙漏两百廿七辞与扫码操作提示">用另一台设备打开微信扫一扫</span>
            <small class="checkout-qr-note" data-checkout-qr-refresh-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听量日两百四十二歌与自动轮询到账说明">扫码后自动轮询核销 · 无需手动刷新</small>
            <small class="checkout-qr-expire" data-checkout-qr-safe-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听星等两百五十四吟">星等两百五十四吟</small>
            <small class="checkout-qr-magneto" data-checkout-qr-magneto="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听磁像两百八十二辞">磁像两百八十二辞</small>
            <small class="checkout-qr-scint" data-checkout-qr-scint="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听闪烁两百九十二吟">闪烁两百九十二吟</small>
          </div>` : `<div class="checkout-qr-pod" data-checkout-qr-fallback="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听罗盘两百卅一吟与核销提示">${status === 'paid' ? '已确认付款，等待存档发放' : '暂未取得可扫描的二维码'}</div>`}
          <div class="checkout-detail-col">
            <div class="checkout-price-hero"><div>
              <small data-checkout-price-label="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听沙漏两百廿七辞与应付金额明细">应付金额（人民币）</small>
              <div class="checkout-big-amount" data-checkout-big-amount="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天象两百廿八吟与当前订单金额"><em>¥</em>${price.yuan}<span>.${price.cents}</span></div>
              <small class="checkout-currency-note" data-checkout-currency-note="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听量日两百四十二歌">量日两百四十二歌</small>
              <small class="checkout-exact-note" data-checkout-exact-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听准直两百六十二吟">准直两百六十二吟</small>
              <small class="checkout-instant-note" data-checkout-instant-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉两百七十三咏">干涉两百七十三咏</small>
              <small class="checkout-cyano-note" data-checkout-cyano-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蔚蓝两百八十六颂">蔚蓝两百八十六颂</small>
              <small class="checkout-astromic-note" data-checkout-astromic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星距两百九十六章">星距两百九十六章</small>
              <small class="checkout-thermo-note" data-checkout-thermo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听温度三百章">温度三百章</small>
              <small class="checkout-albedo-note" data-checkout-albedo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听反照三百零四章">反照三百零四章</small>
              <small class="checkout-lux-note" data-checkout-lux-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听照度三百零八章">照度三百零八章</small>
              <small class="checkout-evapori-note" data-checkout-evapori-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听蒸发三百十二章">蒸发三百十二章</small>
              <small class="checkout-meteorospec-note" data-checkout-meteorospec-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听流谱三百十六章">流谱三百十六章</small>
              <small class="checkout-coronam-note" data-checkout-coronam-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听冕度三百二十章">冕度三百二十章</small>
              <small class="checkout-interferog-note" data-checkout-interferog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听干涉三百二十四章">干涉三百二十四章</small>
              <small class="checkout-selenopolar-note" data-checkout-selenopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听月偏三百二十八章">月偏三百二十八章</small>
              <small class="checkout-astropolar-note" data-checkout-astropolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听星偏三百三十二章">星偏三百三十二章</small>
              <small class="checkout-dopplerog-note" data-checkout-dopplerog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听频移三百三十六章">频移三百三十六章</small>
              <small class="checkout-nutatog-note" data-checkout-nutatog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听章动三百四十章">章动三百四十章</small>
              <small class="checkout-granulog-note" data-checkout-granulog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听米粒三百四十四章">米粒三百四十四章</small>
              <small class="checkout-spiculog-note" data-checkout-spiculog-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听针流三百四十八章">针流三百四十八章</small>
              <small class="checkout-photopolar-note" data-checkout-photopolar-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听光偏三百五十二章">光偏三百五十二章</small>
            </div></div>
            <div class="checkout-meta-strip">
              <span data-checkout-merchant-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听沙漏两百廿七辞与商户核销保障">收款方 ${esc(JIUMIAO_MERCHANT.companyName)}</span>
              <span data-checkout-order-no="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听天象两百廿八吟与微信支付订单编号">单号 <code>${esc(orderNo)}</code></span>
              <span class="checkout-security-pill" data-checkout-security-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听子午两百卅四歌与微信官方直连保障">微信官方直连核销</span>
              <span class="checkout-channel-pill" data-checkout-channel-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听浑天两百卅五章与实时到账通道说明">双端实时到账通道</span>
              <span class="checkout-vip-pill" data-checkout-vip-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听璇玑两百四十九颂与收银核销同步累充说明">核销同步计入贵宾阶</span>
              <span class="checkout-perm-pill" data-checkout-perm-pill="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听定日两百六十五吟与到账权益永久保留说明">到账权益永不过期</span>
              <span class="checkout-spec-pill" data-checkout-spec-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" title="轻触聆听分光两百七十八吟与收银台单号金额商户三要素同屏校验说明">单号金额同屏可核</span>
              <span class="checkout-atmo-pill" data-checkout-atmo-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" title="轻触聆听蒸散两百八十九咏与二维码免缓存纯净拉取说明">原图直拉零旧码缓存</span>
            </div>
            <p class="checkout-help" data-checkout-help-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听贝台两百廿六歌与双端存档说明">付款权益发放至当前浏览器，请保留网站数据。</p>
            <small class="checkout-storage-pill" data-checkout-storage-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听赤道两百卅六辞">赤道两百卅六辞</small>
            <small class="checkout-idempotent-pill" data-checkout-idempotent-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听星等两百五十四吟">星等两百五十四吟</small>
            <small class="checkout-atomic-pill" data-checkout-atomic-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听分光两百七十八吟">分光两百七十八吟</small>
            <small class="checkout-droso-pill" data-checkout-droso-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听夜露两百八十八谣">夜露两百八十八谣</small>
            <div class="checkout-actions">
              <button type="button" class="checkout-confirm-btn" data-check-payment>查询支付状态</button>
              <button type="button" class="checkout-cancel-btn" data-close-checkout>返回商城</button>
            </div>
            <small class="checkout-actions-note" data-checkout-actions-note="0" tabindex="0" role="button" style="cursor:pointer" title="轻触聆听夜晷两百四十五韵与订单保留恢复说明">关闭收银台后仍可在订单页继续支付或核验</small>
            <small class="checkout-cross-tab-note" data-checkout-crosstab-pill="0" tabindex="0" role="button" style="cursor:pointer" data-verse title="聆听准直两百六十二吟">准直两百六十二吟</small>
            <small class="checkout-nofee-note" data-checkout-nofee-pill="0" tabindex="0" role="button" aria-pressed="false" style="cursor:pointer" data-verse title="聆听日冕两百七十章">日冕两百七十章</small>
          </div>
        </div>
      </div>`;
    arrangeVerses(box, box.querySelector('.checkout-detail-col'));
  }

  // 可点听的收藏短章放在分类末尾；权益、价格、库存和支付状态仍在对应操作旁。
  function arrangeVerses(root, destination, includeHeader = false) {
    const verses = root.querySelectorAll('small[data-verse]');
    if (!verses.length && !includeHeader) return;
    const library = document.createElement('details');
    library.className = 'commerce-verses';
    const summary = document.createElement('summary');
    summary.textContent = '星海乐章';
    library.append(summary);
    if (includeHeader) library.append(...headerVerses);
    const groups = new Map();
    for (const verse of verses) {
      const source = verse.closest('article, .vip-tier-pill, .commerce-order-row, .commerce-hero-chip, .commerce-starpass-card');
      const title = source?.querySelector('h3,h4,.welfare-badge,[data-hero-chip-title],[data-vip-tier-title],[data-order-row-title]')?.textContent.trim() || '星港';
      let group = groups.get(title);
      if (!group) {
        group = document.createElement('div');
        const heading = document.createElement('b');
        heading.textContent = title;
        group.append(heading);
        groups.set(title, group);
        library.append(group);
      }
      group.append(verse);
    }
    destination.append(library);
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
    arrangeVerses(body, body, true);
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
      flashStatus(`♛ 星旅月卡今日津贴到账（剩余 ${res.daysLeft} 天）：${res.summary}`);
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
      flashStatus(`已将「${target.name}」强化至 Lv.${res.level}。`);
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
        flashStatus('暂时无法施放，请检查库存、生命和护盾。');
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
    const walletPill = event.target.closest('[data-wallet-pill]');
    if (walletPill) {
      const { survivorSave, rewardSave } = readStates();
      const isBone = walletPill.dataset.walletPill === 'bones';
      flashStatus(isBone
        ? `✦ 当前骨片余额 ${num(survivorSave.bones)}：可在《快乐biubiubiu》唤醒英雄、强化永久天赋或购置战术道具。`
        : `★ 当前星砂余额 ${num(rewardSave.stardust)}：可在《给明天的一封信》兑换蜜糖、星罗盘与轻羽护符，双端游玩互通累计。`);
      return;
    }
    const commerceHeadEl = event.target.closest('#commerce-title[data-commerce-heading]');
    if (commerceHeadEl) {
      const step = Number(commerceHeadEl.dataset.commerceHeading || '0') % 2;
      commerceHeadEl.dataset.commerceHeading = String((step + 1) % 2);
      const anthem = getSailingGalleonBrimAnthem(5);
      const rObj = getJubileeDawnVoyagerRank({ festivalCompleted: Math.min(10, Math.floor((commerceSave.dailyStreak || 0) / 2)) });
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || anthem) : (anthem || primary));
      return;
    }
    const dailyBadgeEl = event.target.closest('[data-daily-welfare-badge]');
    if (dailyBadgeEl) {
      const step = Number(dailyBadgeEl.dataset.dailyWelfareBadge || '0') % 2;
      dailyBadgeEl.dataset.dailyWelfareBadge = String((step + 1) % 2);
      const daily = getDailySupplyStatus(commerceSave);
      const anthem = getSailingGalleonBrimAnthem(0);
      const summary = `✦ 每日星海签到第 ${daily.cycleDay} 日（连签 ${daily.streak} 天）：${daily.entry.title} · 双端免费互通补给。`;
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const vipBadgeEl = event.target.closest('[data-vip-welfare-badge]');
    if (vipBadgeEl) {
      const step = Number(vipBadgeEl.dataset.vipWelfareBadge || '0') % 2;
      vipBadgeEl.dataset.vipWelfareBadge = String((step + 1) % 2);
      const { rewardSave } = readStates();
      const anthem = getSailingGalleonBrimAnthem(3);
      const rObj = getStarlightCollectorRank(Math.min(18, Math.floor((rewardSave.stardust || 0) / 10)), 18);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || anthem) : (anthem || primary));
      return;
    }
    const spEmblemEl = event.target.closest('[data-starpass-emblem]');
    if (spEmblemEl) {
      const step = Number(spEmblemEl.dataset.starpassEmblem || '0') % 2;
      spEmblemEl.dataset.starpassEmblem = String((step + 1) % 2);
      const canticle = getTripleAqueductHairpinCanticle(1);
      const summary = `♛ ${STAR_PASS_SPEC.name}：双端互通 30 日每日津贴与皇冠九喵星宠伴飞礼遇。`;
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const spStatusEl = event.target.closest('[data-starpass-status]');
    if (spStatusEl) {
      const step = Number(spStatusEl.dataset.starpassStatus || '0') % 2;
      spStatusEl.dataset.starpassStatus = String((step + 1) % 2);
      const pass = getStarPassStatus(commerceSave);
      const canticle = getTripleAqueductHairpinCanticle(2);
      const summary = pass.active
        ? `✦ 星旅月卡生效中：剩余 ${pass.daysLeft} 天（有效期至 ${pass.untilKey}），可每日领取双端星礼。`
        : '✦ 星旅月卡待开通：开通立得骨片与星砂礼遇，并连续 30 天每日签收双端津贴。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const spHeadEl = event.target.closest('[data-starpass-heading]');
    if (spHeadEl) {
      const step = Number(spHeadEl.dataset.starpassHeading || '0') % 2;
      spHeadEl.dataset.starpassHeading = String((step + 1) % 2);
      const { rewardSave } = readStates();
      const canticle = getTripleAqueductHairpinCanticle(5);
      const rObj = getWardrobeTailorRank((rewardSave.outfits || []).length, 10);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || canticle) : (canticle || primary));
      return;
    }
    const spSubEl = event.target.closest('[data-starpass-subtitle]');
    if (spSubEl) {
      const step = Number(spSubEl.dataset.starpassSubtitle || '0') % 2;
      spSubEl.dataset.starpassSubtitle = String((step + 1) % 2);
      const sonnet = getMirrorBeaconAnkletSonnet(4);
      const summary = `✦ ${STAR_PASS_SPEC.subtitle} · 每日津贴双端存档实时共享。`;
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const secHeadEl = event.target.closest('[data-commerce-sec-head]');
    if (secHeadEl) {
      const idx = Math.max(0, Math.min(5, Number(secHeadEl.dataset.commerceSecHead || '0') || 0));
      const step = Number(secHeadEl.dataset.secheadStep || '0') % 2;
      secHeadEl.dataset.secheadStep = String((step + 1) % 2);
      const sonnet = getMirrorBeaconAnkletSonnet(idx);
      const rObj = getFestivalRelicRank(Math.min(10, Object.values(loadRewardSave().inventory || {}).reduce((a, b) => a + (Number(b) || 0), 0)), 10);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || sonnet) : (sonnet || primary));
      return;
    }
    const secMetaEl = event.target.closest('[data-commerce-sec-meta]');
    if (secMetaEl) {
      const idx = Math.max(0, Math.min(5, Number(secMetaEl.dataset.commerceSecMeta || '0') || 0));
      const step = Number(secMetaEl.dataset.secmetaStep || '0') % 2;
      secMetaEl.dataset.secmetaStep = String((step + 1) % 2);
      const { survivorSave, rewardSave } = readStates();
      const sonnet = getMirrorBeaconAnkletSonnet(idx);
      const summary = `✦ 双端行囊储蓄：骨片 ${num(survivorSave.bones)} · 星砂 ${num(rewardSave.stardust)} · 伙伴已唤醒 ${survivorSave.unlockedCharacters.length}/${CHARACTERS.length}。`;
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const cardTagEl = event.target.closest('[data-commerce-card-tag]');
    if (cardTagEl) {
      const pid = cardTagEl.dataset.commerceCardTag || '';
      const prod = getCommerceProduct(pid);
      const step = Number(cardTagEl.dataset.ctagStep || '0') % 2;
      cardTagEl.dataset.ctagStep = String((step + 1) % 2);
      const ballad = getConservatoryBelvedereWatchBallad(1);
      const grants = prod ? (previewGrants(prod.id) || prod.grants) : null;
      const summary = prod && grants ? `✦ ${prod.name}（${prod.priceLabel}）：${summarizeGrants(grants)}。` : '';
      flashStatus(step === 1 ? (summary || ballad) : (ballad || summary));
      return;
    }
    const cardTitleEl = event.target.closest('[data-commerce-card-title]');
    if (cardTitleEl) {
      const pid = cardTitleEl.dataset.commerceCardTitle || '';
      const prod = getCommerceProduct(pid);
      const step = Number(cardTitleEl.dataset.ctitleStep || '0') % 2;
      cardTitleEl.dataset.ctitleStep = String((step + 1) % 2);
      const ballad = getConservatoryBelvedereWatchBallad(3);
      const grants = prod ? (previewGrants(prod.id) || prod.grants) : null;
      const summary = prod && grants ? `✦ ${prod.name}发放明细：${summarizeGrants(grants)}。` : '';
      flashStatus(step === 1 ? (summary || ballad) : (ballad || summary));
      return;
    }
    const cardSubEl = event.target.closest('[data-commerce-card-sub]');
    if (cardSubEl) {
      const step = Number(cardSubEl.dataset.csubStep || '0') % 2;
      cardSubEl.dataset.csubStep = String((step + 1) % 2);
      const ballad = getConservatoryBelvedereWatchBallad(5);
      const rObj = getJubileeDawnVoyagerRank({ festivalCompleted: Math.min(10, Math.floor((commerceSave.dailyStreak || 0) / 2)) });
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || ballad) : (ballad || primary));
      return;
    }
    const skillNameEl = event.target.closest('[data-skill-card-name]');
    if (skillNameEl) {
      const sid = skillNameEl.dataset.skillCardName || '';
      const item = META_UPGRADES.find(u => u.id === sid);
      const { survivorSave } = readStates();
      const lvl = item ? (survivorSave.meta[item.id] || 0) : 0;
      const step = Number(skillNameEl.dataset.snameStep || '0') % 2;
      skillNameEl.dataset.snameStep = String((step + 1) % 2);
      const lyric = getCarillonBargeFobLyric(0);
      const summary = item ? `✦ 永久天赋「${item.name}」（Lv.${lvl}/${item.max}）：${item.description}` : '';
      flashStatus(step === 1 ? (summary || lyric) : (lyric || summary));
      return;
    }
    const skillLevelEl = event.target.closest('[data-skill-card-level]');
    if (skillLevelEl) {
      const sid = skillLevelEl.dataset.skillCardLevel || '';
      const item = META_UPGRADES.find(u => u.id === sid);
      const { survivorSave } = readStates();
      const lvl = item ? (survivorSave.meta[item.id] || 0) : 0;
      const nextCost = item && lvl < item.max ? metaCost(item.id, lvl) : 0;
      const step = Number(skillLevelEl.dataset.slvlStep || '0') % 2;
      skillLevelEl.dataset.slvlStep = String((step + 1) % 2);
      const lyric = getCarillonBargeFobLyric(2);
      const summary = item
        ? (lvl >= item.max ? `✦ 「${item.name}」已达满级 Lv.${item.max}，加成在每局星海历练永久生效。` : `✦ 「${item.name}」当前 Lv.${lvl}/${item.max}，下一级需 ${num(nextCost)} 骨片（当前持有 ${num(survivorSave.bones)}）。`)
        : '';
      flashStatus(step === 1 ? (summary || lyric) : (lyric || summary));
      return;
    }
    const skillDescEl = event.target.closest('[data-skill-card-desc]');
    if (skillDescEl) {
      const step = Number(skillDescEl.dataset.sdescStep || '0') % 2;
      skillDescEl.dataset.sdescStep = String((step + 1) % 2);
      const { rewardSave } = readStates();
      const lyric = getCarillonBargeFobLyric(4);
      const rObj = getStarlightCollectorRank(Math.min(18, Math.floor((rewardSave.stardust || 0) / 10)), 18);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || lyric) : (lyric || primary));
      return;
    }
    const tacIconEl = event.target.closest('[data-tactical-item-icon]');
    if (tacIconEl) {
      const tid = tacIconEl.dataset.tacticalItemIcon || '';
      const item = SURVIVOR_TACTICAL_ITEMS.find(i => i.id === tid);
      const step = Number(tacIconEl.dataset.ticonStep || '0') % 2;
      tacIconEl.dataset.ticonStep = String((step + 1) % 2);
      const ode = getSundialColonnadeStudOde(1);
      const summary = item ? `✦ 战术奇物「${item.name}」（${item.badge} · 快捷键 [${item.keyHint}]）：${item.desc}` : '';
      flashStatus(step === 1 ? (summary || ode) : (ode || summary));
      return;
    }
    const tacTitleEl = event.target.closest('[data-tactical-item-title]');
    if (tacTitleEl) {
      const tid = tacTitleEl.dataset.tacticalItemTitle || '';
      const item = SURVIVOR_TACTICAL_ITEMS.find(i => i.id === tid);
      const count = item ? (commerceSave.survivorItems[item.id] || 0) : 0;
      const step = Number(tacTitleEl.dataset.ttitleStep || '0') % 2;
      tacTitleEl.dataset.ttitleStep = String((step + 1) % 2);
      const ode = getSundialColonnadeStudOde(3);
      const summary = item ? `✦ 「${item.name}」当前库存 ×${count}（支持 ${item.bonePrice} 骨片或 ${item.stardustPrice} 星砂双币兑换）。` : '';
      flashStatus(step === 1 ? (summary || ode) : (ode || summary));
      return;
    }
    const tacDescEl = event.target.closest('[data-tactical-item-desc]');
    if (tacDescEl) {
      const step = Number(tacDescEl.dataset.tdescStep || '0') % 2;
      tacDescEl.dataset.tdescStep = String((step + 1) % 2);
      const ode = getSundialColonnadeStudOde(5);
      const rObj = getJubileeDawnVoyagerRank({ festivalCompleted: Math.min(10, Math.floor((commerceSave.dailyStreak || 0) / 2)) });
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || ode) : (ode || primary));
      return;
    }
    const dreamTitleEl = event.target.closest('[data-dream-item-title]');
    if (dreamTitleEl) {
      const did = dreamTitleEl.dataset.dreamItemTitle || '';
      const item = REWARD_ITEMS.find(i => i.id === did);
      const { rewardSave } = readStates();
      const count = item ? (rewardSave.inventory?.[item.id] || 0) : 0;
      const step = Number(dreamTitleEl.dataset.dtitleStep || '0') % 2;
      dreamTitleEl.dataset.dtitleStep = String((step + 1) % 2);
      const psalm = getHarpBridgeLapelPsalm(0);
      const summary = item ? `✦ 解谜奇物「${item.name}」随身邮包库存 ×${count}：${item.desc}` : '';
      flashStatus(step === 1 ? (summary || psalm) : (psalm || summary));
      return;
    }
    const dreamPriceEl = event.target.closest('[data-dream-item-price]');
    if (dreamPriceEl) {
      const did = dreamPriceEl.dataset.dreamItemPrice || '';
      const item = REWARD_ITEMS.find(i => i.id === did);
      const { rewardSave } = readStates();
      const step = Number(dreamPriceEl.dataset.dpriceStep || '0') % 2;
      dreamPriceEl.dataset.dpriceStep = String((step + 1) % 2);
      const psalm = getHarpBridgeLapelPsalm(2);
      const summary = item ? `✦ 「${item.name}」单次兑换需 ${item.price} 星砂（当前持有 ${num(rewardSave.stardust)} 星砂，双端游玩自动累计）。` : '';
      flashStatus(step === 1 ? (summary || psalm) : (psalm || summary));
      return;
    }
    const dreamDescEl = event.target.closest('[data-dream-item-desc]');
    if (dreamDescEl) {
      const step = Number(dreamDescEl.dataset.ddescStep || '0') % 2;
      dreamDescEl.dataset.ddescStep = String((step + 1) % 2);
      const { rewardSave } = readStates();
      const psalm = getHarpBridgeLapelPsalm(4);
      const rObj = getWardrobeTailorRank((rewardSave.outfits || []).length, 10);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || psalm) : (psalm || primary));
      return;
    }
    const vipNoteEl = event.target.closest('[data-vip-progress-note]');
    if (vipNoteEl) {
      const step = Number(vipNoteEl.dataset.vipProgressNote || '0') % 2;
      vipNoteEl.dataset.vipProgressNote = String((step + 1) % 2);
      const vip = getVipStatus(commerceSave);
      const chanty = getHarborGateLapelChanty(1);
      const summary = `♛ 当前贵宾勋阶「${vip.activeBadge}」：累计核销 ${formatYuan(vip.totalPaidFen)}${vip.nextTier ? `，距下一档还差 ${formatYuan(vip.nextTier.thresholdFen - vip.totalPaidFen)}。` : '，已解锁全部贵宾里程碑礼遇。'}`;
      flashStatus(step === 1 ? summary : (chanty || summary));
      return;
    }
    const heroTitleEl = event.target.closest('[data-hero-chip-title]');
    if (heroTitleEl) {
      const hid = heroTitleEl.dataset.heroChipTitle || '';
      const hero = CHARACTERS.find(h => h.id === hid);
      const { survivorSave } = readStates();
      const unlocked = hero ? survivorSave.unlockedCharacters.includes(hero.id) : false;
      const step = Number(heroTitleEl.dataset.htitleStep || '0') % 2;
      heroTitleEl.dataset.htitleStep = String((step + 1) % 2);
      const chanty = getHarborGateLapelChanty(3);
      const summary = hero ? `✦ 星际伙伴「${hero.name} · ${hero.title}」（${unlocked ? '已唤醒可随时出战' : `需 ${num(hero.unlockCost)} 骨片唤醒`}）：${hero.description}` : '';
      flashStatus(step === 1 ? (summary || chanty) : (chanty || summary));
      return;
    }
    const heroDescEl = event.target.closest('[data-hero-chip-desc]');
    if (heroDescEl) {
      const step = Number(heroDescEl.dataset.hdescStep || '0') % 2;
      heroDescEl.dataset.hdescStep = String((step + 1) % 2);
      const chanty = getHarborGateLapelChanty(5);
      const rObj = getFestivalRelicRank(Math.min(10, Object.values(loadRewardSave().inventory || {}).reduce((a, b) => a + (Number(b) || 0), 0)), 10);
      const primary = rObj?.motto ? (`✦ ${rObj.rank} · ${rObj.motto}`) : '';
      flashStatus(step === 1 ? (primary || chanty) : (chanty || primary));
      return;
    }
    const dailyTitleEl = event.target.closest('[data-daily-entry-title]');
    if (dailyTitleEl) {
      const step = Number(dailyTitleEl.dataset.dailyEntryTitle || '0') % 2;
      dailyTitleEl.dataset.dailyEntryTitle = String((step + 1) % 2);
      const daily = getDailySupplyStatus(commerceSave);
      const verse = getPendulumTowerCollarVerse(0);
      const summary = `✦ 今日星礼「${daily.entry.title}」（第 ${daily.cycleDay}/7 日）：${summarizeGrants(daily.grants)}。`;
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const vipTierTitleEl = event.target.closest('[data-vip-tier-title]');
    if (vipTierTitleEl) {
      const tid = vipTierTitleEl.dataset.vipTierTitle || '';
      const vip = getVipStatus(commerceSave);
      const tier = vip.tiers.find(t => t.id === tid);
      const step = Number(vipTierTitleEl.dataset.vtierStep || '0') % 2;
      vipTierTitleEl.dataset.vtierStep = String((step + 1) % 2);
      const verse = getPendulumTowerCollarVerse(2);
      const summary = tier ? `♛ 贵宾里程碑「${tier.badge}」（累充达 ${formatYuan(tier.thresholdFen)}）：${tier.claimed ? '已领取' : tier.claimable ? '已达标可立即领取' : '待解锁'}。` : '';
      flashStatus(step === 1 ? (summary || verse) : (verse || summary));
      return;
    }
    const vipTierGrantsEl = event.target.closest('[data-vip-tier-grants]');
    if (vipTierGrantsEl) {
      const tid = vipTierGrantsEl.dataset.vipTierGrants || '';
      const vip = getVipStatus(commerceSave);
      const tier = vip.tiers.find(t => t.id === tid);
      const step = Number(vipTierGrantsEl.dataset.vgrantsStep || '0') % 2;
      vipTierGrantsEl.dataset.vgrantsStep = String((step + 1) % 2);
      const verse = getPendulumTowerCollarVerse(4);
      const summary = tier ? `✦ 「${tier.badge}」发放明细：${summarizeGrants(tier.grants)}。` : '';
      flashStatus(step === 1 ? (summary || verse) : (verse || summary));
      return;
    }
    const spImmEl = event.target.closest('[data-starpass-imm-label]');
    if (spImmEl) {
      const step = Number(spImmEl.dataset.starpassImmLabel || '0') % 2;
      spImmEl.dataset.starpassImmLabel = String((step + 1) % 2);
      const pass = getStarPassStatus(commerceSave);
      const rhyme = getWindchimeRotundaBeltRhyme(1);
      const summary = `♛ 星旅月卡开通或续期立得：${summarizeGrants(pass.immediateGrants)}。`;
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const spDailyEl = event.target.closest('[data-starpass-daily-label]');
    if (spDailyEl) {
      const step = Number(spDailyEl.dataset.starpassDailyLabel || '0') % 2;
      spDailyEl.dataset.starpassDailyLabel = String((step + 1) % 2);
      const pass = getStarPassStatus(commerceSave);
      const rhyme = getWindchimeRotundaBeltRhyme(3);
      const summary = `✦ 星旅月卡连续 30 天每日可领：${summarizeGrants(pass.dailyGrants)}（双端存档实时共享）。`;
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const ordHeadEl = event.target.closest('[data-orders-sec-head]');
    if (ordHeadEl) {
      const step = Number(ordHeadEl.dataset.ordersSecHead || '0') % 2;
      ordHeadEl.dataset.ordersSecHead = String((step + 1) % 2);
      const rhyme = getWindchimeRotundaBeltRhyme(5);
      const summary = `✦ 微信支付订单中心：当前浏览器共记录 ${paymentState.orders.length} 笔订单，核销后礼遇自动同步双端存档。`;
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const ordEmptyEl = event.target.closest('[data-orders-empty-note]');
    if (ordEmptyEl) {
      const step = Number(ordEmptyEl.dataset.ordersEmptyNote || '0') % 2;
      ordEmptyEl.dataset.ordersEmptyNote = String((step + 1) % 2);
      const anthem = getPostalAirshipLapelAnthem(0);
      const summary = '✦ 当前尚无支付订单记录；每日签到与游玩仍可免费累积骨片与星砂。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const ordRowTitleEl = event.target.closest('[data-order-row-title]');
    if (ordRowTitleEl) {
      const ono = ordRowTitleEl.dataset.orderRowTitle || '';
      const ord = paymentState.orders.find(o => o.orderNo === ono);
      const step = Number(ordRowTitleEl.dataset.ortitleStep || '0') % 2;
      ordRowTitleEl.dataset.ortitleStep = String((step + 1) % 2);
      const anthem = getPostalAirshipLapelAnthem(3);
      const summary = ord ? `✦ 订单「${ord.productName}」（${formatYuan(ord.amountFen)} · 单号 ${ord.orderNo}）。` : '';
      flashStatus(step === 1 ? (summary || anthem) : (anthem || summary));
      return;
    }
    const ordRowStatusEl = event.target.closest('[data-order-row-status]');
    if (ordRowStatusEl) {
      const ono = ordRowStatusEl.dataset.orderRowStatus || '';
      const ord = paymentState.orders.find(o => o.orderNo === ono);
      const step = Number(ordRowStatusEl.dataset.orstatusStep || '0') % 2;
      ordRowStatusEl.dataset.orstatusStep = String((step + 1) % 2);
      const anthem = getPostalAirshipLapelAnthem(5);
      const summary = ord ? `✦ 单号 ${ord.orderNo} 当前核销状态：${ordRowStatusEl.textContent.trim()}。` : '';
      flashStatus(step === 1 ? (summary || anthem) : (anthem || summary));
      return;
    }
    const cardPriceEl = event.target.closest('[data-commerce-card-price]');
    if (cardPriceEl) {
      const pid = cardPriceEl.dataset.commerceCardPrice || '';
      const prod = getCommerceProduct(pid);
      const step = Number(cardPriceEl.dataset.cpriceStep || '0') % 2;
      cardPriceEl.dataset.cpriceStep = String((step + 1) % 2);
      const cantata = getAmphitheaterShellCollarCantata(1);
      const grants = prod ? (previewGrants(prod.id) || prod.grants) : null;
      const summary = prod && grants ? `✦ 「${prod.name}」定价 ${prod.priceLabel}：${summarizeGrants(grants)}。` : '';
      flashStatus(step === 1 ? (summary || cantata) : (cantata || summary));
      return;
    }
    const chkTitleEl = event.target.closest('[data-checkout-title]');
    if (chkTitleEl) {
      const step = Number(chkTitleEl.dataset.checkoutTitle || '0') % 2;
      chkTitleEl.dataset.checkoutTitle = String((step + 1) % 2);
      const cantata = getAmphitheaterShellCollarCantata(3);
      const summary = activeOrder ? `✦ 收银台待核销项目「${activeOrder.productName}」（${formatYuan(activeOrder.amountFen)} · 单号 ${activeOrder.orderNo}）。` : '';
      flashStatus(step === 1 ? (summary || cantata) : (cantata || summary));
      return;
    }
    const chkHelpEl = event.target.closest('[data-checkout-help-note]');
    if (chkHelpEl) {
      const step = Number(chkHelpEl.dataset.checkoutHelpNote || '0') % 2;
      chkHelpEl.dataset.checkoutHelpNote = String((step + 1) % 2);
      const cantata = getAmphitheaterShellCollarCantata(5);
      const summary = '✦ 支付完成后权益将实时写入当前浏览器双端共享存档。';
      flashStatus(step === 1 ? summary : (cantata || summary));
      return;
    }
    const chkScanEl = event.target.closest('[data-checkout-scan-hint]');
    if (chkScanEl) {
      const step = Number(chkScanEl.dataset.checkoutScanHint || '0') % 2;
      chkScanEl.dataset.checkoutScanHint = String((step + 1) % 2);
      const sonnet = getHourglassBelfryBeltSonnet(0);
      const summary = '✦ 打开手机微信扫一扫完成支付后，系统会自动轮询核销并发放星礼。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const chkPriceLblEl = event.target.closest('[data-checkout-price-label]');
    if (chkPriceLblEl) {
      const step = Number(chkPriceLblEl.dataset.checkoutPriceLabel || '0') % 2;
      chkPriceLblEl.dataset.checkoutPriceLabel = String((step + 1) % 2);
      const sonnet = getHourglassBelfryBeltSonnet(2);
      const summary = activeOrder ? `✦ 当前订单应付金额 ${formatYuan(activeOrder.amountFen)}（项目：${activeOrder.productName}）。` : '';
      flashStatus(step === 1 ? (summary || sonnet) : (sonnet || summary));
      return;
    }
    const chkMerchEl = event.target.closest('[data-checkout-merchant-note]');
    if (chkMerchEl) {
      const step = Number(chkMerchEl.dataset.checkoutMerchantNote || '0') % 2;
      chkMerchEl.dataset.checkoutMerchantNote = String((step + 1) % 2);
      const sonnet = getHourglassBelfryBeltSonnet(4);
      const summary = `✦ 官方核销商户：${JIUMIAO_MERCHANT.companyName}，订单状态可在「订单」页随时复查。`;
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const ordersLegacyHeadEl = event.target.closest('[data-orders-legacy-head]');
    if (ordersLegacyHeadEl) {
      const step = Number(ordersLegacyHeadEl.dataset.ordersLegacyHead || '0') % 2;
      ordersLegacyHeadEl.dataset.ordersLegacyHead = String((step + 1) % 2);
      const ballad = getPlanetariumDomePocketBallad(1);
      const summary = '✦ 旧版收银记录仅作本地历史展示，新订单均由微信支付服务实时核验。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const chkBigAmtEl = event.target.closest('[data-checkout-big-amount]');
    if (chkBigAmtEl) {
      const step = Number(chkBigAmtEl.dataset.checkoutBigAmount || '0') % 2;
      chkBigAmtEl.dataset.checkoutBigAmount = String((step + 1) % 2);
      const ballad = getPlanetariumDomePocketBallad(3);
      const summary = activeOrder ? `✦ 本单合计 ${formatYuan(activeOrder.amountFen)}，请核对金额后扫码。` : '✦ 请核对订单应付金额后扫码。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const chkOrderNoEl = event.target.closest('[data-checkout-order-no]');
    if (chkOrderNoEl) {
      const step = Number(chkOrderNoEl.dataset.checkoutOrderNo || '0') % 2;
      chkOrderNoEl.dataset.checkoutOrderNo = String((step + 1) % 2);
      const ballad = getPlanetariumDomePocketBallad(5);
      const summary = activeOrder ? `✦ 微信支付订单号 ${activeOrder.orderNo}，轮询核销中。` : '✦ 微信支付订单编号已就绪。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const ordersLegacyBadgeEl = event.target.closest('[data-orders-legacy-badge]');
    if (ordersLegacyBadgeEl) {
      const step = Number(ordersLegacyBadgeEl.dataset.ordersLegacyBadge || '0') % 2;
      ordersLegacyBadgeEl.dataset.ordersLegacyBadge = String((step + 1) % 2);
      const song = getSextantArchwayFlankSong(0);
      const summary = '✦ 旧版记录留存于本地浏览器，如需新购请使用上方微信扫码服务。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const ordersLegacyTitleEl = event.target.closest('[data-orders-legacy-title]');
    if (ordersLegacyTitleEl) {
      const step = Number(ordersLegacyTitleEl.dataset.ordersLegacyTitle || '0') % 2;
      ordersLegacyTitleEl.dataset.ordersLegacyTitle = String((step + 1) % 2);
      const song = getSextantArchwayFlankSong(2);
      const summary = `✦ 历史订单项目：${ordersLegacyTitleEl.textContent.trim()}。`;
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const ordersLegacyOrdernoEl = event.target.closest('[data-orders-legacy-orderno]');
    if (ordersLegacyOrdernoEl) {
      const step = Number(ordersLegacyOrdernoEl.dataset.ordersLegacyOrderno || '0') % 2;
      ordersLegacyOrdernoEl.dataset.ordersLegacyOrderno = String((step + 1) % 2);
      const song = getSextantArchwayFlankSong(4);
      const summary = `✦ 历史本地${ordersLegacyOrdernoEl.textContent.trim()}，仅作存档回顾。`;
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const tacBadgeEl = event.target.closest('[data-tactical-item-badge]');
    if (tacBadgeEl) {
      const itemId = tacBadgeEl.dataset.tacticalItemBadge;
      const item = SURVIVOR_TACTICAL_ITEMS.find(it => it.id === itemId);
      const step = Number(tacBadgeEl.dataset.tacBadgeStep || '0') % 2;
      tacBadgeEl.dataset.tacBadgeStep = String((step + 1) % 2);
      const ode = getChronographPavilionEpauletteOde(0);
      const summary = item ? `✦ 战术快捷键 [${item.keyHint}] 可在《快乐biubiubiu》中快速施放「${item.name}」。` : '✦ 战术道具快捷键就绪。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dreamIconEl = event.target.closest('[data-dream-item-icon]');
    if (dreamIconEl) {
      const itemId = dreamIconEl.dataset.dreamItemIcon;
      const item = REWARD_ITEMS.find(it => it.id === itemId);
      const step = Number(dreamIconEl.dataset.dreamIconStep || '0') % 2;
      dreamIconEl.dataset.dreamIconStep = String((step + 1) % 2);
      const ode = getChronographPavilionEpauletteOde(3);
      const summary = item ? `✦ 「${item.name}」图鉴徽记已与主线随身邮包连通。` : '✦ 解谜奇物图鉴就绪。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const orderNoRowEl = event.target.closest('[data-order-row-orderno]');
    if (orderNoRowEl) {
      const orderNo = orderNoRowEl.dataset.orderRowOrderno;
      const step = Number(orderNoRowEl.dataset.orderRowNoStep || '0') % 2;
      orderNoRowEl.dataset.orderRowNoStep = String((step + 1) % 2);
      const ode = getChronographPavilionEpauletteOde(5);
      const summary = `✦ 微信支付订单编号 ${orderNo}，支持随时点击右侧查询状态。`;
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const grantChipEl = event.target.closest('[data-grant-chip-pill]');
    if (grantChipEl) {
      const label = grantChipEl.dataset.grantChipPill;
      const step = Number(grantChipEl.dataset.grantChipStep || '0') % 2;
      grantChipEl.dataset.grantChipStep = String((step + 1) % 2);
      const lay = getCompassRotundaEpauletteLay(0);
      const summary = `✦ 礼遇明细「${label}」将于结算或签收后自动写入共享存档。`;
      flashStatus(step === 1 ? summary : (lay || summary));
      return;
    }
    const orderPayerEl = event.target.closest('[data-order-row-payer]');
    if (orderPayerEl) {
      const step = Number(orderPayerEl.dataset.orderPayerStep || '0') % 2;
      orderPayerEl.dataset.orderPayerStep = String((step + 1) % 2);
      const lay = getCompassRotundaEpauletteLay(2);
      const summary = `✦ ${orderPayerEl.textContent.trim()}（按微信支付核销回执实计）。`;
      flashStatus(step === 1 ? summary : (lay || summary));
      return;
    }
    const qrFallbackEl = event.target.closest('[data-checkout-qr-fallback]');
    if (qrFallbackEl) {
      const step = Number(qrFallbackEl.dataset.checkoutQrFallback || '0') % 2;
      qrFallbackEl.dataset.checkoutQrFallback = String((step + 1) % 2);
      const lay = getCompassRotundaEpauletteLay(4);
      const summary = `✦ ${qrFallbackEl.textContent.trim()}，可点击下方「查询支付状态」同步。`;
      flashStatus(step === 1 ? summary : (lay || summary));
      return;
    }
    const vipBarEl = event.target.closest('[data-vip-bar-track]');
    if (vipBarEl) {
      const step = Number(vipBarEl.dataset.vipBarTrack || '0') % 2;
      vipBarEl.dataset.vipBarTrack = String((step + 1) % 2);
      const sonnet = getOrreryPavilionCrownSonnet(0);
      const vip = getVipStatus(commerceSave);
      const summary = `✦ 贵宾累充进度已达 ${formatYuan(vip.totalPaidFen)} / ¥98.00。`;
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const skillPipsEl = event.target.closest('[data-skill-card-pips]');
    if (skillPipsEl) {
      const itemId = skillPipsEl.dataset.skillCardPips;
      const item = META_UPGRADES.find(m => m.id === itemId);
      const step = Number(skillPipsEl.dataset.skillPipsStep || '0') % 2;
      skillPipsEl.dataset.skillPipsStep = String((step + 1) % 2);
      const sonnet = getOrreryPavilionCrownSonnet(3);
      const { survivorSave } = readStates();
      const lvl = survivorSave.meta[itemId] || 0;
      const summary = item ? `✦ 「${item.name}」当前成长刻度 Lv.${lvl} / ${item.max}。` : '✦ 天赋成长刻度已就绪。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const qrImgEl = event.target.closest('[data-checkout-qr-img]');
    if (qrImgEl) {
      const step = Number(qrImgEl.dataset.checkoutQrImg || '0') % 2;
      qrImgEl.dataset.checkoutQrImg = String((step + 1) % 2);
      const sonnet = getOrreryPavilionCrownSonnet(5);
      const summary = activeOrder ? `✦ 微信扫码核销订单 ${activeOrder.orderNo}，请确认商户信息后支付。` : '✦ 微信支付二维码就绪。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dailyStepEl = event.target.closest('[data-daily-step-day]');
    if (dailyStepEl) {
      const day = Number(dailyStepEl.dataset.dailyStepDay || '1');
      const step = Number(dailyStepEl.dataset.dailyStepStep || '0') % 2;
      dailyStepEl.dataset.dailyStepStep = String((step + 1) % 2);
      const anthem = getPlanisphereBridgeClaspAnthem((day - 1) % 6);
      const entry = DAILY_SUPPLY_CYCLE.find(d => d.day === day);
      const summary = entry ? `✦ 第 ${day} 日签到奖励「${entry.title}」：${summarizeGrants(entry.grants)}。` : `✦ 第 ${day} 日签到星礼就绪。`;
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const bundlesHeadEl = event.target.closest('[data-bundles-sec-head]');
    if (bundlesHeadEl) {
      const step = Number(bundlesHeadEl.dataset.bundlesSecHead || '0') % 2;
      bundlesHeadEl.dataset.bundlesSecHead = String((step + 1) % 2);
      const anthem = getPlanisphereBridgeClaspAnthem(2);
      const summary = '✦ 精选星旅礼包均享首充双倍与双端共享发放。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const bundlesMetaEl = event.target.closest('[data-bundles-sec-meta]');
    if (bundlesMetaEl) {
      const step = Number(bundlesMetaEl.dataset.bundlesSecMeta || '0') % 2;
      bundlesMetaEl.dataset.bundlesSecMeta = String((step + 1) % 2);
      const anthem = getPlanisphereBridgeClaspAnthem(4);
      const summary = '✦ 购买完成后权益将实时同步至《快乐biubiubiu》与《给明天的一封信》。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const brandBadgeEl = event.target.closest('[data-commerce-brand-badge]');
    if (brandBadgeEl) {
      const step = Number(brandBadgeEl.dataset.commerceBrandBadge || '0') % 2;
      brandBadgeEl.dataset.commerceBrandBadge = String((step + 1) % 2);
      const ode = getMeridianObservatoryClaspOde(0);
      const summary = '✦ 星海商城双端存档互通，骨片、星砂与月卡特权实时同步。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const ordersHintEl = event.target.closest('[data-orders-refresh-hint]');
    if (ordersHintEl) {
      const step = Number(ordersHintEl.dataset.ordersRefreshHint || '0') % 2;
      ordersHintEl.dataset.ordersRefreshHint = String((step + 1) % 2);
      const ode = getMeridianObservatoryClaspOde(3);
      const summary = '✦ 订单与发放记录均在当前浏览器本地存档实时校验，保留网站数据即可续享。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyStreakEl = event.target.closest('[data-daily-streak-pill]');
    if (dailyStreakEl) {
      const step = Number(dailyStreakEl.dataset.dailyStreakPill || '0') % 2;
      dailyStreakEl.dataset.dailyStreakPill = String((step + 1) % 2);
      const verse = getArmillaryGateClaspVerse(0);
      const summary = '✦ 每日免费星海签到可累计连签里程碑，骨片与星砂即时入账。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const starpassCycleEl = event.target.closest('[data-starpass-cycle-note]');
    if (starpassCycleEl) {
      const step = Number(starpassCycleEl.dataset.starpassCycleNote || '0') % 2;
      starpassCycleEl.dataset.starpassCycleNote = String((step + 1) % 2);
      const verse = getArmillaryGateClaspVerse(2);
      const summary = '✦ 九喵星旅月卡支持 30 日周期顺延叠期，双端每日津贴无缝衔接。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const vipBenefitNoteEl = event.target.closest('[data-vip-benefit-note]');
    if (vipBenefitNoteEl) {
      const step = Number(vipBenefitNoteEl.dataset.vipBenefitNote || '0') % 2;
      vipBenefitNoteEl.dataset.vipBenefitNote = String((step + 1) % 2);
      const sonnet = getEquatorialRotundaBuckleSonnet(1);
      const summary = '✦ 贵宾累充进度随真实核销订单永久累计，解锁档位后礼遇随时可领。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const workshopSyncNoteEl = event.target.closest('[data-workshop-sync-note]');
    if (workshopSyncNoteEl) {
      const step = Number(workshopSyncNoteEl.dataset.workshopSyncNote || '0') % 2;
      workshopSyncNoteEl.dataset.workshopSyncNote = String((step + 1) % 2);
      const sonnet = getEquatorialRotundaBuckleSonnet(4);
      const summary = '✦ 骨骼工坊永久技能一经升级即刻写入双端存档，冒险与无尽模式长期生效。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const heroRosterNoteEl = event.target.closest('[data-hero-roster-note]');
    if (heroRosterNoteEl) {
      const step = Number(heroRosterNoteEl.dataset.heroRosterNote || '0') % 2;
      heroRosterNoteEl.dataset.heroRosterNote = String((step + 1) % 2);
      const anthem = getEclipticBridgeClaspAnthem(1);
      const summary = '✦ 每位星际伙伴均拥有独特初始武技与成长被动，唤醒后永久加入出战名录。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const tacticalSyncNoteEl = event.target.closest('[data-tactical-sync-note]');
    if (tacticalSyncNoteEl) {
      const step = Number(tacticalSyncNoteEl.dataset.tacticalSyncNote || '0') % 2;
      tacticalSyncNoteEl.dataset.tacticalSyncNote = String((step + 1) % 2);
      const anthem = getEclipticBridgeClaspAnthem(3);
      const summary = '✦ 星海战术道具未消耗库存跨局永久保留，局内可按数字快捷键随时施放。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const bundlesDoubleNoteEl = event.target.closest('[data-bundles-double-note]');
    if (bundlesDoubleNoteEl) {
      const step = Number(bundlesDoubleNoteEl.dataset.bundlesDoubleNote || '0') % 2;
      bundlesDoubleNoteEl.dataset.bundlesDoubleNote = String((step + 1) % 2);
      const ballad = getAzimuthPavilionCuffBallad(0);
      const summary = '✦ 破晓星旅精选礼包同时囊括骨片、星砂与奇物补给，首次购入立享双倍加赠。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const bonesDoubleNoteEl = event.target.closest('[data-bones-double-note]');
    if (bonesDoubleNoteEl) {
      const step = Number(bonesDoubleNoteEl.dataset.bonesDoubleNote || '0') % 2;
      bonesDoubleNoteEl.dataset.bonesDoubleNote = String((step + 1) % 2);
      const ballad = getAzimuthPavilionCuffBallad(2);
      const summary = '✦ 每档骨片直充均独立享有首充双倍权益，可用于骨骼工坊强化与伙伴唤醒。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const cardSyncEl = event.target.closest('[data-commerce-card-sync]');
    if (cardSyncEl) {
      const step = Number(cardSyncEl.dataset.syncStep || '0') % 2;
      cardSyncEl.dataset.syncStep = String((step + 1) % 2);
      const lyric = getQuadrantArchwayBuckleLyric(0);
      const summary = '✦ 商品完成微信扫码核销后，骨片、星砂与道具立即同步至双端本地存档。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const dailyResetNoteEl = event.target.closest('[data-daily-reset-note]');
    if (dailyResetNoteEl) {
      const step = Number(dailyResetNoteEl.dataset.dailyResetNote || '0') % 2;
      dailyResetNoteEl.dataset.dailyResetNote = String((step + 1) % 2);
      const lyric = getQuadrantArchwayBuckleLyric(2);
      const summary = '✦ 每日免费星礼按本地自然日零点刷新，已签收的骨片与星砂永久保留。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const skillCardSyncEl = event.target.closest('[data-skill-card-sync]');
    if (skillCardSyncEl) {
      const step = Number(skillCardSyncEl.dataset.syncStep || '0') % 2;
      skillCardSyncEl.dataset.syncStep = String((step + 1) % 2);
      const cantata = getSolsticeDomeCombCantata(1);
      const summary = '✦ 骨骼工坊天赋每升一级均永久叠加属性，在《快乐biubiubiu》冒险与无尽模式全程生效。';
      flashStatus(step === 1 ? summary : (cantata || summary));
      return;
    }
    const tacticalItemSyncEl = event.target.closest('[data-tactical-item-sync]');
    if (tacticalItemSyncEl) {
      const step = Number(tacticalItemSyncEl.dataset.syncStep || '0') % 2;
      tacticalItemSyncEl.dataset.syncStep = String((step + 1) % 2);
      const cantata = getSolsticeDomeCombCantata(3);
      const summary = '✦ 战术道具支持骨片或星砂任选其一兑换，兑换后库存实时写入当前浏览器存档。';
      flashStatus(step === 1 ? summary : (cantata || summary));
      return;
    }
    const vipTierNoteEl = event.target.closest('[data-vip-tier-note]');
    if (vipTierNoteEl) {
      const step = Number(vipTierNoteEl.dataset.syncStep || '0') % 2;
      vipTierNoteEl.dataset.syncStep = String((step + 1) % 2);
      const psalm = getEquinoxBelfryClaspPsalm(0);
      const summary = '✦ 贵宾里程碑档位一经核销达标即永久解锁，奖励发放至双端共享钱包与邮包。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const heroChipSyncEl = event.target.closest('[data-hero-chip-sync]');
    if (heroChipSyncEl) {
      const step = Number(heroChipSyncEl.dataset.syncStep || '0') % 2;
      heroChipSyncEl.dataset.syncStep = String((step + 1) % 2);
      const psalm = getEquinoxBelfryClaspPsalm(2);
      const summary = '✦ 星际伙伴唤醒状态永久保存在当前浏览器存档，冒险与无尽模式均可自由切换出战。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const starpassPetNoteEl = event.target.closest('[data-starpass-pet-note]');
    if (starpassPetNoteEl) {
      const step = Number(starpassPetNoteEl.dataset.starpassPetNote || '0') % 2;
      starpassPetNoteEl.dataset.starpassPetNote = String((step + 1) % 2);
      const song = getHeliometerPavilionBroochSong(0);
      const summary = '✦ 月卡生效期间皇冠九喵星宠将在《快乐biubiubiu》与《给明天的一封信》双端全程伴飞助阵。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const qrRefreshNoteEl = event.target.closest('[data-checkout-qr-refresh-note]');
    if (qrRefreshNoteEl) {
      const step = Number(qrRefreshNoteEl.dataset.checkoutQrRefreshNote || '0') % 2;
      qrRefreshNoteEl.dataset.checkoutQrRefreshNote = String((step + 1) % 2);
      const song = getHeliometerPavilionBroochSong(3);
      const summary = '✦ 微信扫码支付完成后收银台将自动轮询核销并发放权益，也可随时点击查询支付状态。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const walletHintEl = event.target.closest('[data-commerce-wallet-hint]');
    if (walletHintEl) {
      const step = Number(walletHintEl.dataset.commerceWalletHint || '0') % 2;
      walletHintEl.dataset.commerceWalletHint = String((step + 1) % 2);
      const ode = getOctantRotundaStudOde(0);
      const summary = '✦ 骨片与星砂余额在《快乐biubiubiu》与《给明天的一封信》双端页面间实时共享同步。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const ordersMerchantEl = event.target.closest('[data-orders-merchant-pill]');
    if (ordersMerchantEl) {
      const step = Number(ordersMerchantEl.dataset.ordersMerchantPill || '0') % 2;
      ordersMerchantEl.dataset.ordersMerchantPill = String((step + 1) % 2);
      const ode = getOctantRotundaStudOde(2);
      const summary = '✦ 所有微信支付订单均由九喵官方商户接口直连核验，支付状态透明可查。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const starpassImmNoteEl = event.target.closest('[data-starpass-imm-note]');
    if (starpassImmNoteEl) {
      const step = Number(starpassImmNoteEl.dataset.starpassImmNote || '0') % 2;
      starpassImmNoteEl.dataset.starpassImmNote = String((step + 1) % 2);
      const chanty = getAlidadeBelvedereSpurChanty(1);
      const summary = '✦ 无论是首次开通还是提前续期星旅月卡，立得骨片与星砂礼遇均会立即全额发放一次。';
      flashStatus(step === 1 ? summary : (chanty || summary));
      return;
    }
    const starpassDailyNoteEl = event.target.closest('[data-starpass-daily-note]');
    if (starpassDailyNoteEl) {
      const step = Number(starpassDailyNoteEl.dataset.starpassDailyNote || '0') % 2;
      starpassDailyNoteEl.dataset.starpassDailyNote = String((step + 1) % 2);
      const chanty = getAlidadeBelvedereSpurChanty(3);
      const summary = '✦ 月卡生效期内每日零点重置津贴领取资格，双端任一页面均可一键签收当日津贴。';
      flashStatus(step === 1 ? summary : (chanty || summary));
      return;
    }
    const cardMerchantEl = event.target.closest('[data-commerce-card-merchant]');
    if (cardMerchantEl) {
      const step = Number(cardMerchantEl.dataset.syncStep || '0') % 2;
      cardMerchantEl.dataset.syncStep = String((step + 1) % 2);
      const rhyme = getNocturnalArchRosetteRhyme(0);
      const summary = '✦ 商城全系直充与礼包均接入九喵微信官方收银台，扫码核销安全透明。';
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const checkoutHeadBadgeEl = event.target.closest('[data-checkout-head-badge]');
    if (checkoutHeadBadgeEl) {
      const step = Number(checkoutHeadBadgeEl.dataset.checkoutHeadBadge || '0') % 2;
      checkoutHeadBadgeEl.dataset.checkoutHeadBadge = String((step + 1) % 2);
      const rhyme = getNocturnalArchRosetteRhyme(2);
      const summary = '✦ 当前收银台采用受信任 HTTPS 通道直连支付核验接口，不留存任何个人支付凭据。';
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const skillCardCapEl = event.target.closest('[data-skill-card-cap]');
    if (skillCardCapEl) {
      const step = Number(skillCardCapEl.dataset.syncStep || '0') % 2;
      skillCardCapEl.dataset.syncStep = String((step + 1) % 2);
      const sonnet = getTriquetrumPavilionClaspSonnet(1);
      const summary = '✦ 每项工坊天赋最高可升至满阶上限，升级属性与局内成长词条乘算叠加。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalItemModeEl = event.target.closest('[data-tactical-item-mode]');
    if (tacticalItemModeEl) {
      const step = Number(tacticalItemModeEl.dataset.syncStep || '0') % 2;
      tacticalItemModeEl.dataset.syncStep = String((step + 1) % 2);
      const sonnet = getTriquetrumPavilionClaspSonnet(3);
      const summary = '✦ 战术道具可提前多件储备且无背包上限，危急时刻一键扭转战局。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const heroChipRadioEl = event.target.closest('[data-hero-chip-radio]');
    if (heroChipRadioEl) {
      const step = Number(heroChipRadioEl.dataset.radioStep || '0') % 2;
      heroChipRadioEl.dataset.radioStep = String((step + 1) % 2);
      heroChipRadioEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getRadiometerRotundaClaspOde(1);
      const summary = '✦ 已唤醒伙伴自动锁定解锁按钮并执行幂等在列校验，跨标签页同时点击亦绝不重复扣除骨片。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const tacticalItemRadioEl = event.target.closest('[data-tactical-item-radio]');
    if (tacticalItemRadioEl) {
      const step = Number(tacticalItemRadioEl.dataset.radioStep || '0') % 2;
      tacticalItemRadioEl.dataset.radioStep = String((step + 1) % 2);
      tacticalItemRadioEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getRadiometerRotundaClaspOde(3);
      const summary = '✦ 局内点击或按键施放战术道具时，收益结算与库存扣减在同一事务帧内完成，余量显示分毫不差。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dreamItemRadioEl = event.target.closest('[data-dream-item-radio]');
    if (dreamItemRadioEl) {
      const step = Number(dreamItemRadioEl.dataset.radioStep || '0') % 2;
      dreamItemRadioEl.dataset.radioStep = String((step + 1) % 2);
      dreamItemRadioEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getRadiometerRotundaClaspOde(5);
      const summary = '✦ 在商城或关卡顶栏投用解谜奇物后，随身邮包角标与商城卡片库存即刻双向同步刷新。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const vipTierMagnetoEl = event.target.closest('[data-vip-tier-magneto]');
    if (vipTierMagnetoEl) {
      const step = Number(vipTierMagnetoEl.dataset.magnetoStep || '0') % 2;
      vipTierMagnetoEl.dataset.magnetoStep = String((step + 1) % 2);
      vipTierMagnetoEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getMagnetographPavilionBadgeVerse(0);
      const summary = '✦ 一次跨越多档贵宾门槛时，各档礼遇独立记录已领标记，逐档连领幂等入账绝不漏发或重发。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const starpassImmMagnetoEl = event.target.closest('[data-starpass-imm-magneto]');
    if (starpassImmMagnetoEl) {
      const step = Number(starpassImmMagnetoEl.dataset.magnetoStep || '0') % 2;
      starpassImmMagnetoEl.dataset.magnetoStep = String((step + 1) % 2);
      starpassImmMagnetoEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getMagnetographPavilionBadgeVerse(2);
      const summary = '✦ 月卡开通或续期订单核销回执抵达当帧，立得骨片、星砂与30日有效期即在同一事务内原子写入存档。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const checkoutQrMagnetoEl = event.target.closest('[data-checkout-qr-magneto]');
    if (checkoutQrMagnetoEl) {
      const step = Number(checkoutQrMagnetoEl.dataset.magnetoStep || '0') % 2;
      checkoutQrMagnetoEl.dataset.magnetoStep = String((step + 1) % 2);
      checkoutQrMagnetoEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getMagnetographPavilionBadgeVerse(4);
      const summary = '✦ 每张收银二维码均绑定独立商户单号与幂等核销锁，同一订单确认付款后二维码即刻失效防重付。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const dailyHelioPillEl = event.target.closest('[data-daily-helio-pill]');
    if (dailyHelioPillEl) {
      const step = Number(dailyHelioPillEl.dataset.helioStep || '0') % 2;
      dailyHelioPillEl.dataset.helioStep = String((step + 1) % 2);
      dailyHelioPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getHeliomicrometerBelfryClaspHymn(1);
      const summary = '✦ 签收前实时读取最新本地日期键校验当日本机领奖状态，多窗口并排打开亦严格单次发放。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const workshopHelioPillEl = event.target.closest('[data-workshop-helio-pill]');
    if (workshopHelioPillEl) {
      const step = Number(workshopHelioPillEl.dataset.helioStep || '0') % 2;
      workshopHelioPillEl.dataset.helioStep = String((step + 1) % 2);
      workshopHelioPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getHeliomicrometerBelfryClaspHymn(4);
      const summary = '✦ 每次点击智能强化前均即时读取最新技能等级并重算全表最低骨片阶耗，杜绝缓存旧价误差。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const ordersHelioPillEl = event.target.closest('[data-orders-helio-pill]');
    if (ordersHelioPillEl) {
      const step = Number(ordersHelioPillEl.dataset.helioStep || '0') % 2;
      ordersHelioPillEl.dataset.helioStep = String((step + 1) % 2);
      ordersHelioPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getHeliomicrometerBelfryClaspHymn(5);
      const summary = '✦ 订单页金额全程以整数分为单位与商户回执精确比对展示，无浮点舍入偏差。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const vipPyrgeoPillEl = event.target.closest('[data-vip-pyrgeo-pill]');
    if (vipPyrgeoPillEl) {
      const step = Number(vipPyrgeoPillEl.dataset.pyrgeoStep || '0') % 2;
      vipPyrgeoPillEl.dataset.pyrgeoStep = String((step + 1) % 2);
      vipPyrgeoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPyrgeometerBelvedereBadgeCanticle(0);
      const summary = '✦ 已核销贵宾累充总额与各档领奖状态持久化于本机星图账本，断网重开亦恒固无损。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const bundlesPyrgeoPillEl = event.target.closest('[data-bundles-pyrgeo-pill]');
    if (bundlesPyrgeoPillEl) {
      const step = Number(bundlesPyrgeoPillEl.dataset.pyrgeoStep || '0') % 2;
      bundlesPyrgeoPillEl.dataset.pyrgeoStep = String((step + 1) % 2);
      bundlesPyrgeoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPyrgeometerBelvedereBadgeCanticle(2);
      const summary = '✦ 礼包下单与核销入账前均执行双游骨片、星砂与道具仓位承载预检，确保权益分毫不漏。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const skillCardPyrgeoEl = event.target.closest('[data-skill-card-pyrgeo]');
    if (skillCardPyrgeoEl) {
      const step = Number(skillCardPyrgeoEl.dataset.pyrgeoStep || '0') % 2;
      skillCardPyrgeoEl.dataset.pyrgeoStep = String((step + 1) % 2);
      skillCardPyrgeoEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPyrgeometerBelvedereBadgeCanticle(4);
      const summary = '✦ 单项永久技能升至满阶后升级按钮即刻置灰锁定，防止连点误耗宝贵骨片。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const bonesAethrioPillEl = event.target.closest('[data-bones-aethrio-pill]');
    if (bonesAethrioPillEl) {
      const step = Number(bonesAethrioPillEl.dataset.aethrioStep || '0') % 2;
      bonesAethrioPillEl.dataset.aethrioStep = String((step + 1) % 2);
      bonesAethrioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAethrioscopeRotundaClaspSonnet(0);
      const summary = '✦ 骨片核销入账后商城面板同步重绘，骨骼工坊升级与伙伴唤醒按钮无需重开即刻解锁可点。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const stardustAethrioPillEl = event.target.closest('[data-stardust-aethrio-pill]');
    if (stardustAethrioPillEl) {
      const step = Number(stardustAethrioPillEl.dataset.aethrioStep || '0') % 2;
      stardustAethrioPillEl.dataset.aethrioStep = String((step + 1) % 2);
      stardustAethrioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAethrioscopeRotundaClaspSonnet(3);
      const summary = '✦ 星砂核销到账瞬间顶栏钱包与道具兑换区同步刷新，无需切换标签页即可直接兑换奇物。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalAethrioPillEl = event.target.closest('[data-tactical-aethrio-pill]');
    if (tacticalAethrioPillEl) {
      const step = Number(tacticalAethrioPillEl.dataset.aethrioStep || '0') % 2;
      tacticalAethrioPillEl.dataset.aethrioStep = String((step + 1) % 2);
      tacticalAethrioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAethrioscopeRotundaClaspSonnet(5);
      const summary = '✦ 储备复活护符后无需手动按键，局内生命耗尽瞬间自动护主触发并清除周身弹幕。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const heroCyanoPillEl = event.target.closest('[data-hero-cyano-pill]');
    if (heroCyanoPillEl) {
      const step = Number(heroCyanoPillEl.dataset.cyanoStep || '0') % 2;
      heroCyanoPillEl.dataset.cyanoStep = String((step + 1) % 2);
      heroCyanoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCyanometerPavilionClaspOde(0);
      const summary = '✦ 商城唤醒伙伴后即刻同步出战名录，冒险闯关、无尽星潮与每日试炼三大模式当场可选。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dreamCyanoPillEl = event.target.closest('[data-dream-cyano-pill]');
    if (dreamCyanoPillEl) {
      const step = Number(dreamCyanoPillEl.dataset.cyanoStep || '0') % 2;
      dreamCyanoPillEl.dataset.cyanoStep = String((step + 1) % 2);
      dreamCyanoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCyanometerPavilionClaspOde(2);
      const summary = '✦ 局内投用解谜奇物仅提供温暖辅助机制，绝不扣减章节通关星章与全收集成就评级。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutCyanoPillEl = event.target.closest('[data-checkout-cyano-pill]');
    if (checkoutCyanoPillEl) {
      const step = Number(checkoutCyanoPillEl.dataset.cyanoStep || '0') % 2;
      checkoutCyanoPillEl.dataset.cyanoStep = String((step + 1) % 2);
      checkoutCyanoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCyanometerPavilionClaspOde(5);
      const summary = '✦ 轮询侦测到微信支付核销成功并完成发放后，收银弹层自动收起并在顶栏播报到账明细。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const commerceCardDiaphanoEl = event.target.closest('[data-commerce-card-diaphano]');
    if (commerceCardDiaphanoEl) {
      const step = Number(commerceCardDiaphanoEl.dataset.diaphanoStep || '0') % 2;
      commerceCardDiaphanoEl.dataset.diaphanoStep = String((step + 1) % 2);
      commerceCardDiaphanoEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getDiaphanometerArchwayClaspChant(0);
      const summary = '✦ 全商城商品均明码标定骨片、星砂与道具实得数量，100%定额直给零随机盲盒。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const orderSideDiaphanoEl = event.target.closest('[data-order-side-diaphano]');
    if (orderSideDiaphanoEl) {
      const step = Number(orderSideDiaphanoEl.dataset.diaphanoStep || '0') % 2;
      orderSideDiaphanoEl.dataset.diaphanoStep = String((step + 1) % 2);
      orderSideDiaphanoEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getDiaphanometerArchwayClaspChant(3);
      const summary = '✦ 尚在有效期内的未付订单可直接从订单列表唤起原二维码继续扫码，无需重新下单。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const ordersLegacyDiaphanoEl = event.target.closest('[data-orders-legacy-diaphano]');
    if (ordersLegacyDiaphanoEl) {
      const step = Number(ordersLegacyDiaphanoEl.dataset.diaphanoStep || '0') % 2;
      ordersLegacyDiaphanoEl.dataset.diaphanoStep = String((step + 1) % 2);
      ordersLegacyDiaphanoEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getDiaphanometerArchwayClaspChant(5);
      const summary = '✦ 现行官方核销订单与早期本地历史记录上下独立分栏呈现，账目透明一目了然。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const commerceDrosoPillEl = event.target.closest('[data-commerce-droso-pill]');
    if (commerceDrosoPillEl) {
      const step = Number(commerceDrosoPillEl.dataset.drosoStep || '0') % 2;
      commerceDrosoPillEl.dataset.drosoStep = String((step + 1) % 2);
      commerceDrosoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getDrosometerPavilionStudBallad(0);
      const summary = '✦ 局中呼出商城将自动安全暂存战局帧态，关闭商城即刻无缝续玩原关卡而不重置进度。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const starpassDrosoPillEl = event.target.closest('[data-starpass-droso-pill]');
    if (starpassDrosoPillEl) {
      const step = Number(starpassDrosoPillEl.dataset.drosoStep || '0') % 2;
      starpassDrosoPillEl.dataset.drosoStep = String((step + 1) % 2);
      starpassDrosoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getDrosometerPavilionStudBallad(2);
      const summary = '✦ 月卡有效期按自然日独立守护，偶有单日未上线绝不额外惩罚扣减后续生效天数与星宠特权。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const checkoutDrosoPillEl = event.target.closest('[data-checkout-droso-pill]');
    if (checkoutDrosoPillEl) {
      const step = Number(checkoutDrosoPillEl.dataset.drosoStep || '0') % 2;
      checkoutDrosoPillEl.dataset.drosoStep = String((step + 1) % 2);
      checkoutDrosoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getDrosometerPavilionStudBallad(4);
      const summary = '✦ 收银弹层开启期间按下 Esc 键仅安全收起收银台退回商城目录，不会误关整座商城窗口。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const commerceWalletAtmoEl = event.target.closest('[data-commerce-wallet-atmo]');
    if (commerceWalletAtmoEl) {
      const step = Number(commerceWalletAtmoEl.dataset.atmoStep || '0') % 2;
      commerceWalletAtmoEl.dataset.atmoStep = String((step + 1) % 2);
      commerceWalletAtmoEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getAtmometerBelfryBucklePsalm(1);
      const summary = '✦ 骨片与星砂扣费前均经安全整数下界校验，余额不足时直接友好提示而绝不产生负值。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const heroChipAtmoEl = event.target.closest('[data-hero-chip-atmo]');
    if (heroChipAtmoEl) {
      const step = Number(heroChipAtmoEl.dataset.atmoStep || '0') % 2;
      heroChipAtmoEl.dataset.atmoStep = String((step + 1) % 2);
      heroChipAtmoEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getAtmometerBelfryBucklePsalm(3);
      const summary = '✦ 每位已唤醒伙伴进局首秒即自带满载专属觉醒主武器，无需等待升级抽卡。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const checkoutAtmoPillEl = event.target.closest('[data-checkout-atmo-pill]');
    if (checkoutAtmoPillEl) {
      const step = Number(checkoutAtmoPillEl.dataset.atmoStep || '0') % 2;
      checkoutAtmoPillEl.dataset.atmoStep = String((step + 1) % 2);
      checkoutAtmoPillEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getAtmometerBelfryBucklePsalm(5);
      const summary = '✦ 收银二维码按独立订单号实时直拉且启用无引荐隐私策略，杜绝旧单串码缓存。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const commerceErioPillEl = event.target.closest('[data-commerce-erio-pill]');
    if (commerceErioPillEl) {
      const step = Number(commerceErioPillEl.dataset.erioStep || '0') % 2;
      commerceErioPillEl.dataset.erioStep = String((step + 1) % 2);
      commerceErioPillEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getEriometerDomePinAnthem(0);
      const summary = '✦ 迈入 v290.0.0 里程碑版本，双游立体星象舞台与共享商城账本持续保持零绿高对比与无障碍对等。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const starpassErioPillEl = event.target.closest('[data-starpass-erio-pill]');
    if (starpassErioPillEl) {
      const step = Number(starpassErioPillEl.dataset.erioStep || '0') % 2;
      starpassErioPillEl.dataset.erioStep = String((step + 1) % 2);
      starpassErioPillEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getEriometerDomePinAnthem(2);
      const summary = '✦ 多次续期星旅月卡时剩余有效天数在原到期日基础上完整顺延累加，无封顶截断损耗。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const checkoutHeadErioEl = event.target.closest('[data-checkout-head-erio]');
    if (checkoutHeadErioEl) {
      const step = Number(checkoutHeadErioEl.dataset.erioStep || '0') % 2;
      checkoutHeadErioEl.dataset.erioStep = String((step + 1) % 2);
      checkoutHeadErioEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getEriometerDomePinAnthem(5);
      const summary = '✦ 收银弹层开启时自动通过原生 inert 属性锁定底层商城按钮与焦点，避免扫码途中误触切换。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const starpassDailyKoniEl = event.target.closest('[data-starpass-daily-koni]');
    if (starpassDailyKoniEl) {
      const step = Number(starpassDailyKoniEl.dataset.koniStep || '0') % 2;
      starpassDailyKoniEl.dataset.koniStep = String((step + 1) % 2);
      starpassDailyKoniEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getKoniscopeRotundaDropVerse(1);
      const summary = '✦ 当日月卡每日津贴签收成功后按钮即刻置灰锁定并打钩提示，避免重复点击干扰。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const tacticalItemKoniEl = event.target.closest('[data-tactical-item-koni]');
    if (tacticalItemKoniEl) {
      const step = Number(tacticalItemKoniEl.dataset.koniStep || '0') % 2;
      tacticalItemKoniEl.dataset.koniStep = String((step + 1) % 2);
      tacticalItemKoniEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getKoniscopeRotundaDropVerse(3);
      const summary = '✦ 每件战术道具均恒定标明骨片与星砂固定兑换单价，不随购买次数涨价溢价。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const dreamItemKoniEl = event.target.closest('[data-dream-item-koni]');
    if (dreamItemKoniEl) {
      const step = Number(dreamItemKoniEl.dataset.koniStep || '0') % 2;
      dreamItemKoniEl.dataset.koniStep = String((step + 1) % 2);
      dreamItemKoniEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getKoniscopeRotundaDropVerse(5);
      const summary = '✦ 已兑入邮包而尚未投用的解谜奇物独立存储于持久背包，重开关卡或切换节日绝不丢失。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const vipTierScintEl = event.target.closest('[data-vip-tier-scint]');
    if (vipTierScintEl) {
      const step = Number(vipTierScintEl.dataset.scintStep || '0') % 2;
      vipTierScintEl.dataset.scintStep = String((step + 1) % 2);
      vipTierScintEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getScintillometerPavilionBeadHymn(0);
      const summary = '✦ 已领取的贵宾里程碑档位常驻显示金色已领徽记，当前最高荣誉头衔自动在商城顶栏点亮。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const orderRowScintEl = event.target.closest('[data-order-row-scint]');
    if (orderRowScintEl) {
      const step = Number(orderRowScintEl.dataset.scintStep || '0') % 2;
      orderRowScintEl.dataset.scintStep = String((step + 1) % 2);
      orderRowScintEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getScintillometerPavilionBeadHymn(2);
      const summary = '✦ 订单面板按最近创建与核销顺序清晰展示各笔记录，待支付与已发放状态一眼可辨。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const checkoutQrScintEl = event.target.closest('[data-checkout-qr-scint]');
    if (checkoutQrScintEl) {
      const step = Number(checkoutQrScintEl.dataset.scintStep || '0') % 2;
      checkoutQrScintEl.dataset.scintStep = String((step + 1) % 2);
      checkoutQrScintEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getScintillometerPavilionBeadHymn(4);
      const summary = '✦ 收银二维码图像预设固定 162×162 像素几何占位尺寸，加载前后零布局偏移跳动。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const dailyChronoPillEl = event.target.closest('[data-daily-chrono-pill]');
    if (dailyChronoPillEl) {
      const step = Number(dailyChronoPillEl.dataset.chronoStep || '0') % 2;
      dailyChronoPillEl.dataset.chronoStep = String((step + 1) % 2);
      dailyChronoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotochronographBelfryBuckleOde(1);
      const summary = '✦ 每日免费星礼按当前设备本地日历零点准时解锁新一轮签收，无需依赖远端授时服务器。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const vipChronoPillEl = event.target.closest('[data-vip-chrono-pill]');
    if (vipChronoPillEl) {
      const step = Number(vipChronoPillEl.dataset.chronoStep || '0') % 2;
      vipChronoPillEl.dataset.chronoStep = String((step + 1) % 2);
      vipChronoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotochronographBelfryBuckleOde(3);
      const summary = '✦ 贵宾进度条按累计核销分值与最高里程碑门槛实时映射百分比并精确提示差额。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const starpassChronoPillEl = event.target.closest('[data-starpass-chrono-pill]');
    if (starpassChronoPillEl) {
      const step = Number(starpassChronoPillEl.dataset.chronoStep || '0') % 2;
      starpassChronoPillEl.dataset.chronoStep = String((step + 1) % 2);
      starpassChronoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotochronographBelfryBuckleOde(5);
      const summary = '✦ 月卡生效期间同时展示剩余自然天数与具体截止日历日期，余期规划一目了然。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const bundlesNephoPillEl = event.target.closest('[data-bundles-nepho-pill]');
    if (bundlesNephoPillEl) {
      const step = Number(bundlesNephoPillEl.dataset.nephoStep || '0') % 2;
      bundlesNephoPillEl.dataset.nephoStep = String((step + 1) % 2);
      bundlesNephoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getNephoscopeBelvedereClaspCanticle(0);
      const summary = '✦ 每档商品角标实时预览首充双倍生效状态，已享用档位自动切换为常驻标准实得清单。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopNephoPillEl = event.target.closest('[data-workshop-nepho-pill]');
    if (workshopNephoPillEl) {
      const step = Number(workshopNephoPillEl.dataset.nephoStep || '0') % 2;
      workshopNephoPillEl.dataset.nephoStep = String((step + 1) % 2);
      workshopNephoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getNephoscopeBelvedereClaspCanticle(2);
      const summary = '✦ 当工坊全套永久技能均达满级时，一键智能强化按钮自动锁定并点亮全满阶完结勋标。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersNephoPillEl = event.target.closest('[data-orders-nepho-pill]');
    if (ordersNephoPillEl) {
      const step = Number(ordersNephoPillEl.dataset.nephoStep || '0') % 2;
      ordersNephoPillEl.dataset.nephoStep = String((step + 1) % 2);
      ordersNephoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getNephoscopeBelvedereClaspCanticle(4);
      const summary = '✦ 首次游玩的全新浏览器访问订单页时呈现清爽空状态说明，零冗余请求与零异常报错。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesSelenoPillEl = event.target.closest('[data-heroes-seleno-pill]');
    if (heroesSelenoPillEl) {
      const step = Number(heroesSelenoPillEl.dataset.selenoStep || '0') % 2;
      heroesSelenoPillEl.dataset.selenoStep = String((step + 1) % 2);
      heroesSelenoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSelenographRotundaClaspSonnet(1);
      const summary = '✦ 星际伙伴一经唤醒即解锁完整初始武技与被动增益，切换出战立即在三模式中生效。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalSelenoPillEl = event.target.closest('[data-tactical-seleno-pill]');
    if (tacticalSelenoPillEl) {
      const step = Number(tacticalSelenoPillEl.dataset.selenoStep || '0') % 2;
      tacticalSelenoPillEl.dataset.selenoStep = String((step + 1) % 2);
      tacticalSelenoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSelenographRotundaClaspSonnet(3);
      const summary = '✦ 战术道具未消耗库存持久化保存于本地存档，跨日或跨场重新开局仍可随时按快捷键施放。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamSelenoPillEl = event.target.closest('[data-dream-seleno-pill]');
    if (dreamSelenoPillEl) {
      const step = Number(dreamSelenoPillEl.dataset.selenoStep || '0') % 2;
      dreamSelenoPillEl.dataset.selenoStep = String((step + 1) % 2);
      dreamSelenoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSelenographRotundaClaspSonnet(5);
      const summary = '✦ 已入手的解谜奇物在全章节与十幕佳节均保留，重返任意过往关卡挑战依旧可随时取用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesAstromicPillEl = event.target.closest('[data-bones-astromic-pill]');
    if (bonesAstromicPillEl) {
      const step = Number(bonesAstromicPillEl.dataset.astromicStep || '0') % 2;
      bonesAstromicPillEl.dataset.astromicStep = String((step + 1) % 2);
      bonesAstromicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstromicrometerPavilionClaspOde(0);
      const summary = '✦ 骨片直充各档位首充翻倍额度彼此独立计算，任选一档核销后其余档位仍完整保留首充礼遇。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustAstromicPillEl = event.target.closest('[data-stardust-astromic-pill]');
    if (stardustAstromicPillEl) {
      const step = Number(stardustAstromicPillEl.dataset.astromicStep || '0') % 2;
      stardustAstromicPillEl.dataset.astromicStep = String((step + 1) % 2);
      stardustAstromicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstromicrometerPavilionClaspOde(2);
      const summary = '✦ 星砂直充各档位首充双倍额度互相独立，核销任一档位不会消耗其余档位的首次加赠资格。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutAstromicPillEl = event.target.closest('[data-checkout-astromic-pill]');
    if (checkoutAstromicPillEl) {
      const step = Number(checkoutAstromicPillEl.dataset.astromicStep || '0') % 2;
      checkoutAstromicPillEl.dataset.astromicStep = String((step + 1) % 2);
      checkoutAstromicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstromicrometerPavilionClaspOde(4);
      const summary = '✦ 收起微信支付收银台弹窗后订单流水依旧保存在本地记录中，可随时切回订单页继续核验发放。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyBaroPillEl = event.target.closest('[data-daily-baro-pill]');
    if (dailyBaroPillEl) {
      const step = Number(dailyBaroPillEl.dataset.baroStep || '0') % 2;
      dailyBaroPillEl.dataset.baroStep = String((step + 1) % 2);
      dailyBaroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarographBelfryClaspSonnet(1);
      const summary = '✦ 每日星礼连续领满七日后将在次日零点无缝开启新一轮七日礼遇循环，常驻不间断。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipBaroPillEl = event.target.closest('[data-vip-baro-pill]');
    if (vipBaroPillEl) {
      const step = Number(vipBaroPillEl.dataset.baroStep || '0') % 2;
      vipBaroPillEl.dataset.baroStep = String((step + 1) % 2);
      vipBaroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarographBelfryClaspSonnet(3);
      const summary = '✦ 贵宾累充进度条连续累计历史实付总额，跨过任一里程碑后余下金额全额顺延至下一阶。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassBaroPillEl = event.target.closest('[data-starpass-baro-pill]');
    if (starpassBaroPillEl) {
      const step = Number(starpassBaroPillEl.dataset.baroStep || '0') % 2;
      starpassBaroPillEl.dataset.baroStep = String((step + 1) % 2);
      starpassBaroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarographBelfryClaspSonnet(5);
      const summary = '✦ 在星旅月卡仍处于生效期时再次续费，可立即再领一次开通立得双币并在到期日上直接顺延30天。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesAnemoPillEl = event.target.closest('[data-bundles-anemo-pill]');
    if (bundlesAnemoPillEl) {
      const step = Number(bundlesAnemoPillEl.dataset.anemoStep || '0') % 2;
      bundlesAnemoPillEl.dataset.anemoStep = String((step + 1) % 2);
      bundlesAnemoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAnemographBelvedereClaspCanticle(0);
      const summary = '✦ 每款精选礼包均以单行明细标清骨片、星砂与奇物实得总值，直充优惠幅度一目了然。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopAnemoPillEl = event.target.closest('[data-workshop-anemo-pill]');
    if (workshopAnemoPillEl) {
      const step = Number(workshopAnemoPillEl.dataset.anemoStep || '0') % 2;
      workshopAnemoPillEl.dataset.anemoStep = String((step + 1) % 2);
      workshopAnemoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAnemographBelvedereClaspCanticle(2);
      const summary = '✦ 每次完成任意永久强化后，智能按钮立即重新比对剩余技能升阶消耗，始终锁定当前最低耗项。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersAnemoPillEl = event.target.closest('[data-orders-anemo-pill]');
    if (ordersAnemoPillEl) {
      const step = Number(ordersAnemoPillEl.dataset.anemoStep || '0') % 2;
      ordersAnemoPillEl.dataset.anemoStep = String((step + 1) % 2);
      ordersAnemoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAnemographBelvedereClaspCanticle(4);
      const summary = '✦ 本机支付订单按最近下单时间清晰排列，已发放与待核验状态徽标直观可辨。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesHygroPillEl = event.target.closest('[data-heroes-hygro-pill]');
    if (heroesHygroPillEl) {
      const step = Number(heroesHygroPillEl.dataset.hygroStep || '0') % 2;
      heroesHygroPillEl.dataset.hygroStep = String((step + 1) % 2);
      heroesHygroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHygrographRotundaClaspSonnet(1);
      const summary = '✦ 星际伙伴唤醒后即刻永久归入本机名册，跨局或重开游戏均不会退阶或重新锁定。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalHygroPillEl = event.target.closest('[data-tactical-hygro-pill]');
    if (tacticalHygroPillEl) {
      const step = Number(tacticalHygroPillEl.dataset.hygroStep || '0') % 2;
      tacticalHygroPillEl.dataset.hygroStep = String((step + 1) % 2);
      tacticalHygroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHygrographRotundaClaspSonnet(3);
      const summary = '✦ 战术道具确认兑换后即时扣除对应货币并同步增加库存计数，零网络等待延迟。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamHygroPillEl = event.target.closest('[data-dream-hygro-pill]');
    if (dreamHygroPillEl) {
      const step = Number(dreamHygroPillEl.dataset.hygroStep || '0') % 2;
      dreamHygroPillEl.dataset.hygroStep = String((step + 1) % 2);
      dreamHygroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHygrographRotundaClaspSonnet(5);
      const summary = '✦ 随身邮包内每件解谜奇物的当前持有数量直接显示在卡片角标上，补给规划一目了然。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesThermoPillEl = event.target.closest('[data-bones-thermo-pill]');
    if (bonesThermoPillEl) {
      const step = Number(bonesThermoPillEl.dataset.thermoStep || '0') % 2;
      bonesThermoPillEl.dataset.thermoStep = String((step + 1) % 2);
      bonesThermoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getThermographPavilionClaspOde(0);
      const summary = '✦ 骨片直充所有档位均无前置解锁门槛，可按需直接点选任意档位即时核销入账。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustThermoPillEl = event.target.closest('[data-stardust-thermo-pill]');
    if (stardustThermoPillEl) {
      const step = Number(stardustThermoPillEl.dataset.thermoStep || '0') % 2;
      stardustThermoPillEl.dataset.thermoStep = String((step + 1) % 2);
      stardustThermoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getThermographPavilionClaspOde(2);
      const summary = '✦ 星砂直充各档位均零前置限制，可随时依据目标奇物或战术需求自由择档补充。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutThermoPillEl = event.target.closest('[data-checkout-thermo-pill]');
    if (checkoutThermoPillEl) {
      const step = Number(checkoutThermoPillEl.dataset.thermoStep || '0') % 2;
      checkoutThermoPillEl.dataset.thermoStep = String((step + 1) % 2);
      checkoutThermoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getThermographPavilionClaspOde(4);
      const summary = '✦ 未扫码支付前可随时关闭收银台弹窗或按 Esc 退出，不会扣费且可重新挑选档位。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyPluvioPillEl = event.target.closest('[data-daily-pluvio-pill]');
    if (dailyPluvioPillEl) {
      const step = Number(dailyPluvioPillEl.dataset.pluvioStep || '0') % 2;
      dailyPluvioPillEl.dataset.pluvioStep = String((step + 1) % 2);
      dailyPluvioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPluviographBelfryClaspSonnet(1);
      const summary = '✦ 每日星礼若中间偶有漏签，已达成的连续进度不会倒退清零，下次登录即可接着往后领取。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipPluvioPillEl = event.target.closest('[data-vip-pluvio-pill]');
    if (vipPluvioPillEl) {
      const step = Number(vipPluvioPillEl.dataset.pluvioStep || '0') % 2;
      vipPluvioPillEl.dataset.pluvioStep = String((step + 1) % 2);
      vipPluvioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPluviographBelfryClaspSonnet(3);
      const summary = '✦ 贵宾累充金额自动汇总所有已核销实付订单，多笔小额直充亦可叠加解锁高阶里程碑。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassPluvioPillEl = event.target.closest('[data-starpass-pluvio-pill]');
    if (starpassPluvioPillEl) {
      const step = Number(starpassPluvioPillEl.dataset.pluvioStep || '0') % 2;
      starpassPluvioPillEl.dataset.pluvioStep = String((step + 1) % 2);
      starpassPluvioPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPluviographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡每日签收获得的骨片与星砂均直接汇入共享金库，生存冒险与叙事解谜可随时取用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesActinoPillEl = event.target.closest('[data-bundles-actino-pill]');
    if (bundlesActinoPillEl) {
      const step = Number(bundlesActinoPillEl.dataset.actinoStep || '0') % 2;
      bundlesActinoPillEl.dataset.actinoStep = String((step + 1) % 2);
      bundlesActinoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getActinographBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包将双币与多种奇物打包为单笔核销，一次扫码即可同时入账，无需反复下单。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopActinoPillEl = event.target.closest('[data-workshop-actino-pill]');
    if (workshopActinoPillEl) {
      const step = Number(workshopActinoPillEl.dataset.actinoStep || '0') % 2;
      workshopActinoPillEl.dataset.actinoStep = String((step + 1) % 2);
      workshopActinoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getActinographBelvedereClaspCanticle(2);
      const summary = '✦ 除顶部一键智能择优强化外，您也可随时点击任意技能卡片，按个人流派偏好精准升级。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersActinoPillEl = event.target.closest('[data-orders-actino-pill]');
    if (ordersActinoPillEl) {
      const step = Number(ordersActinoPillEl.dataset.actinoStep || '0') % 2;
      ordersActinoPillEl.dataset.actinoStep = String((step + 1) % 2);
      ordersActinoPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getActinographBelvedereClaspCanticle(4);
      const summary = '✦ 每条订单卡片均直接列明商户订单号、商品名与实付人民币金额，核对账单无需二次跳转。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesSolariPillEl = event.target.closest('[data-heroes-solari-pill]');
    if (heroesSolariPillEl) {
      const step = Number(heroesSolariPillEl.dataset.solariStep || '0') % 2;
      heroesSolariPillEl.dataset.solariStep = String((step + 1) % 2);
      heroesSolariPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSolarigraphRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒后即可出战「无尽试炼」并同步记录最高波次与积分至排行榜。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalSolariPillEl = event.target.closest('[data-tactical-solari-pill]');
    if (tacticalSolariPillEl) {
      const step = Number(tacticalSolariPillEl.dataset.solariStep || '0') % 2;
      tacticalSolariPillEl.dataset.solariStep = String((step + 1) % 2);
      tacticalSolariPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSolarigraphRotundaClaspSonnet(2);
      const summary = '✦ 战术道具在局内消耗后，可随时回到本区以骨片或星砂无限次补充库存。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamSolariPillEl = event.target.closest('[data-dream-solari-pill]');
    if (dreamSolariPillEl) {
      const step = Number(dreamSolariPillEl.dataset.solariStep || '0') % 2;
      dreamSolariPillEl.dataset.solariStep = String((step + 1) % 2);
      dreamSolariPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSolarigraphRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物兑换后自动随章节机关触发，无需在战斗中额外切出菜单启用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesAlbedoPillEl = event.target.closest('[data-bones-albedo-pill]');
    if (bonesAlbedoPillEl) {
      const step = Number(bonesAlbedoPillEl.dataset.albedoStep || '0') % 2;
      bonesAlbedoPillEl.dataset.albedoStep = String((step + 1) % 2);
      bonesAlbedoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAlbedometerPavilionClaspOde(0);
      const summary = '✦ 每笔骨片充值均在「订单记录」保留完整商户单号与金额，随时可查。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustAlbedoPillEl = event.target.closest('[data-stardust-albedo-pill]');
    if (stardustAlbedoPillEl) {
      const step = Number(stardustAlbedoPillEl.dataset.albedoStep || '0') % 2;
      stardustAlbedoPillEl.dataset.albedoStep = String((step + 1) % 2);
      stardustAlbedoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAlbedometerPavilionClaspOde(3);
      const summary = '✦ 星砂充值到账后即可立即在「伙伴」「战术道具」与「解谜奇物」区兑换使用。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutAlbedoPillEl = event.target.closest('[data-checkout-albedo-pill]');
    if (checkoutAlbedoPillEl) {
      const step = Number(checkoutAlbedoPillEl.dataset.albedoStep || '0') % 2;
      checkoutAlbedoPillEl.dataset.albedoStep = String((step + 1) % 2);
      checkoutAlbedoPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAlbedometerPavilionClaspOde(5);
      const summary = '✦ 未支付时关闭收银台将立即停止轮询并释放待付草稿，不会产生任何扣款。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyPyranoPillEl = event.target.closest('[data-daily-pyrano-pill]');
    if (dailyPyranoPillEl) {
      const step = Number(dailyPyranoPillEl.dataset.pyranoStep || '0') % 2;
      dailyPyranoPillEl.dataset.pyranoStep = String((step + 1) % 2);
      dailyPyranoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyranometerBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼共设四档独立好礼，可按进度逐档领满，绝不互相覆盖。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipPyranoPillEl = event.target.closest('[data-vip-pyrano-pill]');
    if (vipPyranoPillEl) {
      const step = Number(vipPyranoPillEl.dataset.pyranoStep || '0') % 2;
      vipPyranoPillEl.dataset.pyranoStep = String((step + 1) % 2);
      vipPyranoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyranometerBelfryClaspSonnet(2);
      const summary = '✦ 已解锁的贵宾特权与折扣会在所有存档中永久叠加，不会随周期清零。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassPyranoPillEl = event.target.closest('[data-starpass-pyrano-pill]');
    if (starpassPyranoPillEl) {
      const step = Number(starpassPyranoPillEl.dataset.pyranoStep || '0') % 2;
      starpassPyranoPillEl.dataset.pyranoStep = String((step + 1) % 2);
      starpassPyranoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyranometerBelfryClaspSonnet(5);
      const summary = '✦ 月卡开通成功瞬间即刻发放立得礼包与首日双币津贴，无需等待次日。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesCeiloPillEl = event.target.closest('[data-bundles-ceilo-pill]');
    if (bundlesCeiloPillEl) {
      const step = Number(bundlesCeiloPillEl.dataset.ceiloStep || '0') % 2;
      bundlesCeiloPillEl.dataset.ceiloStep = String((step + 1) % 2);
      bundlesCeiloPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCeilometerBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包的骨片、星砂与专属特权均在卡片内逐项列明，购前一目了然。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopCeiloPillEl = event.target.closest('[data-workshop-ceilo-pill]');
    if (workshopCeiloPillEl) {
      const step = Number(workshopCeiloPillEl.dataset.ceiloStep || '0') % 2;
      workshopCeiloPillEl.dataset.ceiloStep = String((step + 1) % 2);
      workshopCeiloPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCeilometerBelvedereClaspCanticle(2);
      const summary = '✦ 每张永久技能卡均实时显示当前等级与满级上限，方便规划骨片分配。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersCeiloPillEl = event.target.closest('[data-orders-ceilo-pill]');
    if (ordersCeiloPillEl) {
      const step = Number(ordersCeiloPillEl.dataset.ceiloStep || '0') % 2;
      ordersCeiloPillEl.dataset.ceiloStep = String((step + 1) % 2);
      ordersCeiloPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCeilometerBelvedereClaspCanticle(4);
      const summary = '✦ 订单区支持点击刷新或补单核验，确保每笔已完成支付都能顺利到账。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesTransmissoPillEl = event.target.closest('[data-heroes-transmisso-pill]');
    if (heroesTransmissoPillEl) {
      const step = Number(heroesTransmissoPillEl.dataset.transmissoStep || '0') % 2;
      heroesTransmissoPillEl.dataset.transmissoStep = String((step + 1) % 2);
      heroesTransmissoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTransmissometerRotundaClaspSonnet(0);
      const summary = '✦ 已唤醒伙伴在冒险、无尽与试炼模式之间随时切换出战，无需重复解锁。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalTransmissoPillEl = event.target.closest('[data-tactical-transmisso-pill]');
    if (tacticalTransmissoPillEl) {
      const step = Number(tacticalTransmissoPillEl.dataset.transmissoStep || '0') % 2;
      tacticalTransmissoPillEl.dataset.transmissoStep = String((step + 1) % 2);
      tacticalTransmissoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTransmissometerRotundaClaspSonnet(2);
      const summary = '✦ 所有战术道具均采用固定兑换单价，无论补购多少次都不会涨价。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamTransmissoPillEl = event.target.closest('[data-dream-transmisso-pill]');
    if (dreamTransmissoPillEl) {
      const step = Number(dreamTransmissoPillEl.dataset.transmissoStep || '0') % 2;
      dreamTransmissoPillEl.dataset.transmissoStep = String((step + 1) % 2);
      dreamTransmissoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTransmissometerRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物支持使用骨片或星砂任意一种货币直接兑换，灵活调配余量。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesLuxPillEl = event.target.closest('[data-bones-lux-pill]');
    if (bonesLuxPillEl) {
      const step = Number(bonesLuxPillEl.dataset.luxStep || '0') % 2;
      bonesLuxPillEl.dataset.luxStep = String((step + 1) % 2);
      bonesLuxPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getLuxmeterPavilionClaspOde(0);
      const summary = '✦ 充值到账的骨片与所有已唤醒角色共享，切换出战伙伴也能自由使用。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustLuxPillEl = event.target.closest('[data-stardust-lux-pill]');
    if (stardustLuxPillEl) {
      const step = Number(stardustLuxPillEl.dataset.luxStep || '0') % 2;
      stardustLuxPillEl.dataset.luxStep = String((step + 1) % 2);
      stardustLuxPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getLuxmeterPavilionClaspOde(3);
      const summary = '✦ 充值到账的星砂同样全角色与全模式共享，随时用于兑换战术道具与奇物。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutLuxPillEl = event.target.closest('[data-checkout-lux-pill]');
    if (checkoutLuxPillEl) {
      const step = Number(checkoutLuxPillEl.dataset.luxStep || '0') % 2;
      checkoutLuxPillEl.dataset.luxStep = String((step + 1) % 2);
      checkoutLuxPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getLuxmeterPavilionClaspOde(5);
      const summary = '✦ 收银台内置下单互斥锁，防止短时间重复点击生成多张相同待付订单。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyOzonoPillEl = event.target.closest('[data-daily-ozono-pill]');
    if (dailyOzonoPillEl) {
      const step = Number(dailyOzonoPillEl.dataset.ozonoStep || '0') % 2;
      dailyOzonoPillEl.dataset.ozonoStep = String((step + 1) % 2);
      dailyOzonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOzonographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼领取的双币实时入账钱包，当场即可在商城各区兑换心仪道具。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipOzonoPillEl = event.target.closest('[data-vip-ozono-pill]');
    if (vipOzonoPillEl) {
      const step = Number(vipOzonoPillEl.dataset.ozonoStep || '0') % 2;
      vipOzonoPillEl.dataset.ozonoStep = String((step + 1) % 2);
      vipOzonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOzonographBelfryClaspSonnet(2);
      const summary = '✦ 累充达到对应贵宾档位后特权自动激活，无需额外领取或手动开启。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassOzonoPillEl = event.target.closest('[data-starpass-ozono-pill]');
    if (starpassOzonoPillEl) {
      const step = Number(starpassOzonoPillEl.dataset.ozonoStep || '0') % 2;
      starpassOzonoPillEl.dataset.ozonoStep = String((step + 1) % 2);
      starpassOzonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOzonographBelfryClaspSonnet(5);
      const summary = '✦ 月卡剩余有效天数与每日津贴进度会在本地与云端存档间自动保持同步。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesAerosolPillEl = event.target.closest('[data-bundles-aerosol-pill]');
    if (bundlesAerosolPillEl) {
      const step = Number(bundlesAerosolPillEl.dataset.aerosolStep || '0') % 2;
      bundlesAerosolPillEl.dataset.aerosolStep = String((step + 1) % 2);
      bundlesAerosolPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAerosolmeterBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包支付确认后，包内骨片、星砂与附赠权益将一次性原子级全额入账。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopAerosolPillEl = event.target.closest('[data-workshop-aerosol-pill]');
    if (workshopAerosolPillEl) {
      const step = Number(workshopAerosolPillEl.dataset.aerosolStep || '0') % 2;
      workshopAerosolPillEl.dataset.aerosolStep = String((step + 1) % 2);
      workshopAerosolPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAerosolmeterBelvedereClaspCanticle(2);
      const summary = '✦ 工坊永久属性强化对全部已唤醒与未来唤醒的出战伙伴即刻共享生效。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersAerosolPillEl = event.target.closest('[data-orders-aerosol-pill]');
    if (ordersAerosolPillEl) {
      const step = Number(ordersAerosolPillEl.dataset.aerosolStep || '0') % 2;
      ordersAerosolPillEl.dataset.aerosolStep = String((step + 1) % 2);
      ordersAerosolPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAerosolmeterBelvedereClaspCanticle(4);
      const summary = '✦ 订单记录默认将最近发起与完成的交易置顶展示，核查最新充值更加快捷。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesPsychroPillEl = event.target.closest('[data-heroes-psychro-pill]');
    if (heroesPsychroPillEl) {
      const step = Number(heroesPsychroPillEl.dataset.psychroStep || '0') % 2;
      heroesPsychroPillEl.dataset.psychroStep = String((step + 1) % 2);
      heroesPsychroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPsychrometerRotundaClaspSonnet(0);
      const summary = '✦ 每张伙伴卡片均直接列明初始主武器与战斗特长，唤醒前即可清晰对比。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalPsychroPillEl = event.target.closest('[data-tactical-psychro-pill]');
    if (tacticalPsychroPillEl) {
      const step = Number(tacticalPsychroPillEl.dataset.psychroStep || '0') % 2;
      tacticalPsychroPillEl.dataset.psychroStep = String((step + 1) % 2);
      tacticalPsychroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPsychrometerRotundaClaspSonnet(2);
      const summary = '✦ 战术道具卡片右上角实时展示当前库存余量，兑换后数字即刻递增。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamPsychroPillEl = event.target.closest('[data-dream-psychro-pill]');
    if (dreamPsychroPillEl) {
      const step = Number(dreamPsychroPillEl.dataset.psychroStep || '0') % 2;
      dreamPsychroPillEl.dataset.psychroStep = String((step + 1) % 2);
      dreamPsychroPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPsychrometerRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物在六大主线章节与十幕四季佳节关卡中均可顺畅生效。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesEvaporiPillEl = event.target.closest('[data-bones-evapori-pill]');
    if (bonesEvaporiPillEl) {
      const step = Number(bonesEvaporiPillEl.dataset.evaporiStep || '0') % 2;
      bonesEvaporiPillEl.dataset.evaporiStep = String((step + 1) % 2);
      bonesEvaporiPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getEvaporimeterPavilionClaspOde(0);
      const summary = '✦ 账户内的骨片余额永久保留，不会因版本更迭或赛季轮换而清零过期。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustEvaporiPillEl = event.target.closest('[data-stardust-evapori-pill]');
    if (stardustEvaporiPillEl) {
      const step = Number(stardustEvaporiPillEl.dataset.evaporiStep || '0') % 2;
      stardustEvaporiPillEl.dataset.evaporiStep = String((step + 1) % 2);
      stardustEvaporiPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getEvaporimeterPavilionClaspOde(3);
      const summary = '✦ 账户内的星砂余额同样长期永久有效，可随时留存至后续心仪伙伴与奇物兑换。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutEvaporiPillEl = event.target.closest('[data-checkout-evapori-pill]');
    if (checkoutEvaporiPillEl) {
      const step = Number(checkoutEvaporiPillEl.dataset.evaporiStep || '0') % 2;
      checkoutEvaporiPillEl.dataset.evaporiStep = String((step + 1) % 2);
      checkoutEvaporiPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getEvaporimeterPavilionClaspOde(5);
      const summary = '✦ 扫码支付确认后收银台将自动收起，并实时刷新顶部双币余额与解锁状态。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyBarocycloPillEl = event.target.closest('[data-daily-barocyclo-pill]');
    if (dailyBarocycloPillEl) {
      const step = Number(dailyBarocycloPillEl.dataset.barocycloStep || '0') % 2;
      dailyBarocycloPillEl.dataset.barocycloStep = String((step + 1) % 2);
      dailyBarocycloPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarocyclonometerBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼完全免费开放，无需任何前置充值即可每日打卡领取双币好礼。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipBarocycloPillEl = event.target.closest('[data-vip-barocyclo-pill]');
    if (vipBarocycloPillEl) {
      const step = Number(vipBarocycloPillEl.dataset.barocycloStep || '0') % 2;
      vipBarocycloPillEl.dataset.barocycloStep = String((step + 1) % 2);
      vipBarocycloPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarocyclonometerBelfryClaspSonnet(2);
      const summary = '✦ 贵宾成长条实时展示当前累充金额与距离下一档位的精确差额，透明清晰。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassBarocycloPillEl = event.target.closest('[data-starpass-barocyclo-pill]');
    if (starpassBarocycloPillEl) {
      const step = Number(starpassBarocycloPillEl.dataset.barocycloStep || '0') % 2;
      starpassBarocycloPillEl.dataset.barocycloStep = String((step + 1) % 2);
      starpassBarocycloPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBarocyclonometerBelfryClaspSonnet(5);
      const summary = '✦ 月卡在有效期内再次购买将自动顺延总有效天数，原有剩余天数一天不损。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesElectroPillEl = event.target.closest('[data-bundles-electro-pill]');
    if (bundlesElectroPillEl) {
      const step = Number(bundlesElectroPillEl.dataset.electroStep || '0') % 2;
      bundlesElectroPillEl.dataset.electroStep = String((step + 1) % 2);
      bundlesElectroPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getElectrometerBelvedereClaspCanticle(0);
      const summary = '✦ 购买任一精选礼包的实付金额均全额同步计入上方贵宾累充进度。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopElectroPillEl = event.target.closest('[data-workshop-electro-pill]');
    if (workshopElectroPillEl) {
      const step = Number(workshopElectroPillEl.dataset.electroStep || '0') % 2;
      workshopElectroPillEl.dataset.electroStep = String((step + 1) % 2);
      workshopElectroPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getElectrometerBelvedereClaspCanticle(2);
      const summary = '✦ 工坊永久技能强化无任何随机概率，每次投入骨片均 100% 稳定晋升等级。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersElectroPillEl = event.target.closest('[data-orders-electro-pill]');
    if (ordersElectroPillEl) {
      const step = Number(ordersElectroPillEl.dataset.electroStep || '0') % 2;
      ordersElectroPillEl.dataset.electroStep = String((step + 1) % 2);
      ordersElectroPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getElectrometerBelvedereClaspCanticle(4);
      const summary = '✦ 订单补单与刷新核验全程具备幂等保护，多次点击亦绝不重复扣款或错账。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesKeraunoPillEl = event.target.closest('[data-heroes-kerauno-pill]');
    if (heroesKeraunoPillEl) {
      const step = Number(heroesKeraunoPillEl.dataset.keraunoStep || '0') % 2;
      heroesKeraunoPillEl.dataset.keraunoStep = String((step + 1) % 2);
      heroesKeraunoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getKeraunographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴一经唤醒即解锁完整初始战力，并自动继承工坊全部永久强化等级。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalKeraunoPillEl = event.target.closest('[data-tactical-kerauno-pill]');
    if (tacticalKeraunoPillEl) {
      const step = Number(tacticalKeraunoPillEl.dataset.keraunoStep || '0') % 2;
      tacticalKeraunoPillEl.dataset.keraunoStep = String((step + 1) % 2);
      tacticalKeraunoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getKeraunographRotundaClaspSonnet(2);
      const summary = '✦ 主动型战术道具在战斗中支持数字快捷键或点击图标零读条瞬发。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamKeraunoPillEl = event.target.closest('[data-dream-kerauno-pill]');
    if (dreamKeraunoPillEl) {
      const step = Number(dreamKeraunoPillEl.dataset.keraunoStep || '0') % 2;
      dreamKeraunoPillEl.dataset.keraunoStep = String((step + 1) % 2);
      dreamKeraunoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getKeraunographRotundaClaspSonnet(5);
      const summary = '✦ 已兑换入包的解谜奇物保存在本地存档中，离线游玩也能随时取用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesMeteorospecPillEl = event.target.closest('[data-bones-meteorospec-pill]');
    if (bonesMeteorospecPillEl) {
      const step = Number(bonesMeteorospecPillEl.dataset.meteorospecStep || '0') % 2;
      bonesMeteorospecPillEl.dataset.meteorospecStep = String((step + 1) % 2);
      bonesMeteorospecPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getMeteorospectrographPavilionClaspOde(0);
      const summary = '✦ 购买任意档位骨片的实付人民币金额均 1:1 实时累入贵宾成长进度。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustMeteorospecPillEl = event.target.closest('[data-stardust-meteorospec-pill]');
    if (stardustMeteorospecPillEl) {
      const step = Number(stardustMeteorospecPillEl.dataset.meteorospecStep || '0') % 2;
      stardustMeteorospecPillEl.dataset.meteorospecStep = String((step + 1) % 2);
      stardustMeteorospecPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getMeteorospectrographPavilionClaspOde(3);
      const summary = '✦ 购买任意档位星砂的实付人民币金额同样全额同步计入贵宾累充档位。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutMeteorospecPillEl = event.target.closest('[data-checkout-meteorospec-pill]');
    if (checkoutMeteorospecPillEl) {
      const step = Number(checkoutMeteorospecPillEl.dataset.meteorospecStep || '0') % 2;
      checkoutMeteorospecPillEl.dataset.meteorospecStep = String((step + 1) % 2);
      checkoutMeteorospecPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getMeteorospectrographPavilionClaspOde(5);
      const summary = '✦ 若扫码停留超时导致二维码失效，可直接在收银台一键刷新获取新码。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyAuroraPillEl = event.target.closest('[data-daily-aurora-pill]');
    if (dailyAuroraPillEl) {
      const step = Number(dailyAuroraPillEl.dataset.auroraStep || '0') % 2;
      dailyAuroraPillEl.dataset.auroraStep = String((step + 1) % 2);
      dailyAuroraPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAuroragraphBelfryClaspSonnet(0);
      const summary = '✦ 领满四日星礼循环后，次日将自动开启全新一轮四档免费奖励。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipAuroraPillEl = event.target.closest('[data-vip-aurora-pill]');
    if (vipAuroraPillEl) {
      const step = Number(vipAuroraPillEl.dataset.auroraStep || '0') % 2;
      vipAuroraPillEl.dataset.auroraStep = String((step + 1) % 2);
      vipAuroraPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAuroragraphBelfryClaspSonnet(2);
      const summary = '✦ 贵宾等级一旦达成即终身永久保留，无任何周期考核或降级机制。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassAuroraPillEl = event.target.closest('[data-starpass-aurora-pill]');
    if (starpassAuroraPillEl) {
      const step = Number(starpassAuroraPillEl.dataset.auroraStep || '0') % 2;
      starpassAuroraPillEl.dataset.auroraStep = String((step + 1) % 2);
      starpassAuroraPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAuroragraphBelfryClaspSonnet(5);
      const summary = '✦ 月卡采用单次买断扫码制，绝不绑定自动扣款协议，省心又安全。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesMagnetomPillEl = event.target.closest('[data-bundles-magnetom-pill]');
    if (bundlesMagnetomPillEl) {
      const step = Number(bundlesMagnetomPillEl.dataset.magnetomStep || '0') % 2;
      bundlesMagnetomPillEl.dataset.magnetomStep = String((step + 1) % 2);
      bundlesMagnetomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getMagnetometerBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包在收银台支持微信支付与支付宝双通道自由切换扫码。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopMagnetomPillEl = event.target.closest('[data-workshop-magnetom-pill]');
    if (workshopMagnetomPillEl) {
      const step = Number(workshopMagnetomPillEl.dataset.magnetomStep || '0') % 2;
      workshopMagnetomPillEl.dataset.magnetomStep = String((step + 1) % 2);
      workshopMagnetomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getMagnetometerBelvedereClaspCanticle(2);
      const summary = '✦ 工坊已提升的永久技能等级在任何战局失利后均完整保留，绝不退级。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersMagnetomPillEl = event.target.closest('[data-orders-magnetom-pill]');
    if (ordersMagnetomPillEl) {
      const step = Number(ordersMagnetomPillEl.dataset.magnetomStep || '0') % 2;
      ordersMagnetomPillEl.dataset.magnetomStep = String((step + 1) % 2);
      ordersMagnetomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getMagnetometerBelvedereClaspCanticle(4);
      const summary = '✦ 每条订单记录均清晰标明支付方式与发放状态，方便随时核对账目。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesIonoPillEl = event.target.closest('[data-heroes-iono-pill]');
    if (heroesIonoPillEl) {
      const step = Number(heroesIonoPillEl.dataset.ionoStep || '0') % 2;
      heroesIonoPillEl.dataset.ionoStep = String((step + 1) % 2);
      heroesIonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getIonographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒记录通过原子存档锁在同源多个页签间即时同步，绝不丢失。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalIonoPillEl = event.target.closest('[data-tactical-iono-pill]');
    if (tacticalIonoPillEl) {
      const step = Number(tacticalIonoPillEl.dataset.ionoStep || '0') % 2;
      tacticalIonoPillEl.dataset.ionoStep = String((step + 1) % 2);
      tacticalIonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getIonographRotundaClaspSonnet(2);
      const summary = '✦ 战术道具不设每日购买次数上限，挑战高难波次前可按需充足备战。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamIonoPillEl = event.target.closest('[data-dream-iono-pill]');
    if (dreamIonoPillEl) {
      const step = Number(dreamIonoPillEl.dataset.ionoStep || '0') % 2;
      dreamIonoPillEl.dataset.ionoStep = String((step + 1) % 2);
      dreamIonoPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getIonographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物兑换与使用余量在多窗口与随身邮包之间实时双向同步。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesCoronamPillEl = event.target.closest('[data-bones-coronam-pill]');
    if (bonesCoronamPillEl) {
      const step = Number(bonesCoronamPillEl.dataset.coronamStep || '0') % 2;
      bonesCoronamPillEl.dataset.coronamStep = String((step + 1) % 2);
      bonesCoronamPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCoronameterPavilionClaspOde(0);
      const summary = '✦ 骨片各档位均为最终人民币实付价，绝无任何额外通道费或手续费。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustCoronamPillEl = event.target.closest('[data-stardust-coronam-pill]');
    if (stardustCoronamPillEl) {
      const step = Number(stardustCoronamPillEl.dataset.coronamStep || '0') % 2;
      stardustCoronamPillEl.dataset.coronamStep = String((step + 1) % 2);
      stardustCoronamPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCoronameterPavilionClaspOde(3);
      const summary = '✦ 星砂各档位同样明码实价展示，所见价格即为扫码最终支付金额。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutCoronamPillEl = event.target.closest('[data-checkout-coronam-pill]');
    if (checkoutCoronamPillEl) {
      const step = Number(checkoutCoronamPillEl.dataset.coronamStep || '0') % 2;
      checkoutCoronamPillEl.dataset.coronamStep = String((step + 1) % 2);
      checkoutCoronamPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getCoronameterPavilionClaspOde(5);
      const summary = '✦ 收银台结算金额与商城卡片标价严格一致，分毫不差透明可核。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailySpectropolarPillEl = event.target.closest('[data-daily-spectropolar-pill]');
    if (dailySpectropolarPillEl) {
      const step = Number(dailySpectropolarPillEl.dataset.spectropolarStep || '0') % 2;
      dailySpectropolarPillEl.dataset.spectropolarStep = String((step + 1) % 2);
      dailySpectropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectropolarimeterBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼无任何广告弹窗或强制等待，轻点按钮即可瞬间入账。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipSpectropolarPillEl = event.target.closest('[data-vip-spectropolar-pill]');
    if (vipSpectropolarPillEl) {
      const step = Number(vipSpectropolarPillEl.dataset.spectropolarStep || '0') % 2;
      vipSpectropolarPillEl.dataset.spectropolarStep = String((step + 1) % 2);
      vipSpectropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectropolarimeterBelfryClaspSonnet(2);
      const summary = '✦ 所有贵宾档位的门槛金额与赠送双币明细均在面板完整列示。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassSpectropolarPillEl = event.target.closest('[data-starpass-spectropolar-pill]');
    if (starpassSpectropolarPillEl) {
      const step = Number(starpassSpectropolarPillEl.dataset.spectropolarStep || '0') % 2;
      starpassSpectropolarPillEl.dataset.spectropolarStep = String((step + 1) % 2);
      starpassSpectropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectropolarimeterBelfryClaspSonnet(5);
      const summary = '✦ 开通或续期月卡的实付金额同样 100% 同步计入贵宾累充进度。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesRefractomPillEl = event.target.closest('[data-bundles-refractom-pill]');
    if (bundlesRefractomPillEl) {
      const step = Number(bundlesRefractomPillEl.dataset.refractomStep || '0') % 2;
      bundlesRefractomPillEl.dataset.refractomStep = String((step + 1) % 2);
      bundlesRefractomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getRefractometerBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包解锁的双币与专属权益永久写入本地存档，绝无过期失效限制。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopRefractomPillEl = event.target.closest('[data-workshop-refractom-pill]');
    if (workshopRefractomPillEl) {
      const step = Number(workshopRefractomPillEl.dataset.refractomStep || '0') % 2;
      workshopRefractomPillEl.dataset.refractomStep = String((step + 1) % 2);
      workshopRefractomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getRefractometerBelvedereClaspCanticle(2);
      const summary = '✦ 一键智能强化自动检索未满级技能中骨片消耗最低的一项优先升级。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersRefractomPillEl = event.target.closest('[data-orders-refractom-pill]');
    if (ordersRefractomPillEl) {
      const step = Number(ordersRefractomPillEl.dataset.refractomStep || '0') % 2;
      ordersRefractomPillEl.dataset.refractomStep = String((step + 1) % 2);
      ordersRefractomPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getRefractometerBelvedereClaspCanticle(4);
      const summary = '✦ 已完成的充值订单号与发放快照持久保存在本地账本，跨会话随时可查。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesPyrheliogPillEl = event.target.closest('[data-heroes-pyrheliog-pill]');
    if (heroesPyrheliogPillEl) {
      const step = Number(heroesPyrheliogPillEl.dataset.pyrheliogStep || '0') % 2;
      heroesPyrheliogPillEl.dataset.pyrheliogStep = String((step + 1) % 2);
      heroesPyrheliogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyrheliographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒既可使用生存积累的骨片，也可使用星砂按标价自由解锁。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalPyrheliogPillEl = event.target.closest('[data-tactical-pyrheliog-pill]');
    if (tacticalPyrheliogPillEl) {
      const step = Number(tacticalPyrheliogPillEl.dataset.pyrheliogStep || '0') % 2;
      tacticalPyrheliogPillEl.dataset.pyrheliogStep = String((step + 1) % 2);
      tacticalPyrheliogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyrheliographRotundaClaspSonnet(2);
      const summary = '✦ 已兑换未消耗的战术道具永久保留在背包内，重开新局仍可随时取用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamPyrheliogPillEl = event.target.closest('[data-dream-pyrheliog-pill]');
    if (dreamPyrheliogPillEl) {
      const step = Number(dreamPyrheliogPillEl.dataset.pyrheliogStep || '0') % 2;
      dreamPyrheliogPillEl.dataset.pyrheliogStep = String((step + 1) % 2);
      dreamPyrheliogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPyrheliographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物一经兑换即刻写入《掀起你的头盖骨》顶部随身邮包，无需重登。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesInterferogPillEl = event.target.closest('[data-bones-interferog-pill]');
    if (bonesInterferogPillEl) {
      const step = Number(bonesInterferogPillEl.dataset.interferogStep || '0') % 2;
      bonesInterferogPillEl.dataset.interferogStep = String((step + 1) % 2);
      bonesInterferogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getInterferographPavilionClaspOde(0);
      const summary = '✦ 骨片各充值档位支持按需多次选购全额累加，钱包储蓄不设封顶上限。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustInterferogPillEl = event.target.closest('[data-stardust-interferog-pill]');
    if (stardustInterferogPillEl) {
      const step = Number(stardustInterferogPillEl.dataset.interferogStep || '0') % 2;
      stardustInterferogPillEl.dataset.interferogStep = String((step + 1) % 2);
      stardustInterferogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getInterferographPavilionClaspOde(3);
      const summary = '✦ 星砂到账后同时刷新《掀起你的头盖骨》与《快乐biubiubiu》双端钱包余额。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutInterferogPillEl = event.target.closest('[data-checkout-interferog-pill]');
    if (checkoutInterferogPillEl) {
      const step = Number(checkoutInterferogPillEl.dataset.interferogStep || '0') % 2;
      checkoutInterferogPillEl.dataset.interferogStep = String((step + 1) % 2);
      checkoutInterferogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getInterferographPavilionClaspOde(5);
      const summary = '✦ 未扫码完成支付前随时关闭收银台均不会产生扣款，重新选购自由无忧。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyBolidegPillEl = event.target.closest('[data-daily-bolideg-pill]');
    if (dailyBolidegPillEl) {
      const step = Number(dailyBolidegPillEl.dataset.bolidegStep || '0') % 2;
      dailyBolidegPillEl.dataset.bolidegStep = String((step + 1) % 2);
      dailyBolidegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBolidegraphBelfryClaspSonnet(0);
      const summary = '✦ 每日免费星礼即使中途间隔数日未登录，也绝无扣罚，重返即续领下一档。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipBolidegPillEl = event.target.closest('[data-vip-bolideg-pill]');
    if (vipBolidegPillEl) {
      const step = Number(vipBolidegPillEl.dataset.bolidegStep || '0') % 2;
      vipBolidegPillEl.dataset.bolidegStep = String((step + 1) % 2);
      vipBolidegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBolidegraphBelfryClaspSonnet(2);
      const summary = '✦ 单笔跨越多档贵宾门槛时，沿途所有已达标档位的里程碑奖励将一次性全部解锁。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassBolidegPillEl = event.target.closest('[data-starpass-bolideg-pill]');
    if (starpassBolidegPillEl) {
      const step = Number(starpassBolidegPillEl.dataset.bolidegStep || '0') % 2;
      starpassBolidegPillEl.dataset.bolidegStep = String((step + 1) % 2);
      starpassBolidegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getBolidegraphBelfryClaspSonnet(5);
      const summary = '✦ 星辉月卡开通当日既立即发放开通直赠礼，又可即刻领取当日首份每日津贴。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesZodiacogPillEl = event.target.closest('[data-bundles-zodiacog-pill]');
    if (bundlesZodiacogPillEl) {
      const step = Number(bundlesZodiacogPillEl.dataset.zodiacogStep || '0') % 2;
      bundlesZodiacogPillEl.dataset.zodiacogStep = String((step + 1) % 2);
      bundlesZodiacogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getZodiacographBelvedereClaspCanticle(0);
      const summary = '✦ 每款精选礼包所含骨片、星砂与奇物数量均在卡面逐项完整列示，零盲盒概率。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopZodiacogPillEl = event.target.closest('[data-workshop-zodiacog-pill]');
    if (workshopZodiacogPillEl) {
      const step = Number(workshopZodiacogPillEl.dataset.zodiacogStep || '0') % 2;
      workshopZodiacogPillEl.dataset.zodiacogStep = String((step + 1) % 2);
      workshopZodiacogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getZodiacographBelvedereClaspCanticle(2);
      const summary = '✦ 单项或全部永久技能达满级上限后自动锁定按钮，彻底杜绝重复误扣骨片。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersZodiacogPillEl = event.target.closest('[data-orders-zodiacog-pill]');
    if (ordersZodiacogPillEl) {
      const step = Number(ordersZodiacogPillEl.dataset.zodiacogStep || '0') % 2;
      ordersZodiacogPillEl.dataset.zodiacogStep = String((step + 1) % 2);
      ordersZodiacogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getZodiacographBelvedereClaspCanticle(4);
      const summary = '✦ 仍在有效期内的待支付订单可在订单页随时重新打开收银台二维码继续完成支付。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesTellurogPillEl = event.target.closest('[data-heroes-tellurog-pill]');
    if (heroesTellurogPillEl) {
      const step = Number(heroesTellurogPillEl.dataset.tellurogStep || '0') % 2;
      heroesTellurogPillEl.dataset.tellurogStep = String((step + 1) % 2);
      heroesTellurogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTellurographRotundaClaspSonnet(0);
      const summary = '✦ 每位伙伴一经唤醒即永久归属存档并锁定已拥有状态，绝不会发生重复扣费。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalTellurogPillEl = event.target.closest('[data-tactical-tellurog-pill]');
    if (tacticalTellurogPillEl) {
      const step = Number(tacticalTellurogPillEl.dataset.tellurogStep || '0') % 2;
      tacticalTellurogPillEl.dataset.tellurogStep = String((step + 1) % 2);
      tacticalTellurogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTellurographRotundaClaspSonnet(2);
      const summary = '✦ 在《快乐biubiubiu》战局内打开商城时，可直接点击卡片上的立即施放按钮即时生效。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamTellurogPillEl = event.target.closest('[data-dream-tellurog-pill]');
    if (dreamTellurogPillEl) {
      const step = Number(dreamTellurogPillEl.dataset.tellurogStep || '0') % 2;
      dreamTellurogPillEl.dataset.tellurogStep = String((step + 1) % 2);
      dreamTellurogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getTellurographRotundaClaspSonnet(5);
      const summary = '✦ 在《掀起你的头盖骨》关卡中打开商城，亦可直接点击奇物卡片立即触发护佑效果。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesSelenopolarPillEl = event.target.closest('[data-bones-selenopolar-pill]');
    if (bonesSelenopolarPillEl) {
      const step = Number(bonesSelenopolarPillEl.dataset.selenopolarStep || '0') % 2;
      bonesSelenopolarPillEl.dataset.selenopolarStep = String((step + 1) % 2);
      bonesSelenopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSelenopolarimeterPavilionClaspOde(0);
      const summary = '✦ 商城补给骨片与战局通关获取的骨片合并入账、100% 等价通用，无绑定区分。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustSelenopolarPillEl = event.target.closest('[data-stardust-selenopolar-pill]');
    if (stardustSelenopolarPillEl) {
      const step = Number(stardustSelenopolarPillEl.dataset.selenopolarStep || '0') % 2;
      stardustSelenopolarPillEl.dataset.selenopolarStep = String((step + 1) % 2);
      stardustSelenopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSelenopolarimeterPavilionClaspOde(3);
      const summary = '✦ 商城补给星砂与章节探索收集的星砂完全同池合并，可兑换商城内任意星砂项目。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutSelenopolarPillEl = event.target.closest('[data-checkout-selenopolar-pill]');
    if (checkoutSelenopolarPillEl) {
      const step = Number(checkoutSelenopolarPillEl.dataset.selenopolarStep || '0') % 2;
      checkoutSelenopolarPillEl.dataset.selenopolarStep = String((step + 1) % 2);
      checkoutSelenopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSelenopolarimeterPavilionClaspOde(5);
      const summary = '✦ 手机端完成付款后，除自动轮询外还可随时点击收银台核验按钮立即拉取到账结果。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyHeliopolarPillEl = event.target.closest('[data-daily-heliopolar-pill]');
    if (dailyHeliopolarPillEl) {
      const step = Number(dailyHeliopolarPillEl.dataset.heliopolarStep || '0') % 2;
      dailyHeliopolarPillEl.dataset.heliopolarStep = String((step + 1) % 2);
      dailyHeliopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliopolarigraphBelfryClaspSonnet(0);
      const summary = '✦ 每日免费星礼基于本地日历判定，即使处于离线单机状态亦可照常签收入包。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipHeliopolarPillEl = event.target.closest('[data-vip-heliopolar-pill]');
    if (vipHeliopolarPillEl) {
      const step = Number(vipHeliopolarPillEl.dataset.heliopolarStep || '0') % 2;
      vipHeliopolarPillEl.dataset.heliopolarStep = String((step + 1) % 2);
      vipHeliopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliopolarigraphBelfryClaspSonnet(2);
      const summary = '✦ 贵宾里程碑达标后待领礼遇长期保留资格，何时打开商城点击均可全额补领。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassHeliopolarPillEl = event.target.closest('[data-starpass-heliopolar-pill]');
    if (starpassHeliopolarPillEl) {
      const step = Number(starpassHeliopolarPillEl.dataset.heliopolarStep || '0') % 2;
      starpassHeliopolarPillEl.dataset.heliopolarStep = String((step + 1) % 2);
      starpassHeliopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliopolarigraphBelfryClaspSonnet(5);
      const summary = '✦ 月卡每日津贴在《掀起你的头盖骨》与《快乐biubiubiu》任意一端的商城打开均可一键领取。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesCosmogPillEl = event.target.closest('[data-bundles-cosmog-pill]');
    if (bundlesCosmogPillEl) {
      const step = Number(bundlesCosmogPillEl.dataset.cosmogStep || '0') % 2;
      bundlesCosmogPillEl.dataset.cosmogStep = String((step + 1) % 2);
      bundlesCosmogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCosmographBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包发放的骨片与星砂可在工坊强化、伙伴唤醒、战术道具及解谜奇物间自由支配。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopCosmogPillEl = event.target.closest('[data-workshop-cosmog-pill]');
    if (workshopCosmogPillEl) {
      const step = Number(workshopCosmogPillEl.dataset.cosmogStep || '0') % 2;
      workshopCosmogPillEl.dataset.cosmogStep = String((step + 1) % 2);
      workshopCosmogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCosmographBelvedereClaspCanticle(2);
      const summary = '✦ 工坊每张技能卡片均清晰列示当前等级、属性增益描述与下一级所需精确骨片数。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersCosmogPillEl = event.target.closest('[data-orders-cosmog-pill]');
    if (ordersCosmogPillEl) {
      const step = Number(ordersCosmogPillEl.dataset.cosmogStep || '0') % 2;
      ordersCosmogPillEl.dataset.cosmogStep = String((step + 1) % 2);
      ordersCosmogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCosmographBelvedereClaspCanticle(4);
      const summary = '✦ 若付款后意外关闭页面，下次启动或打开商城时将自动静默核验并补齐待发放权益。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesEchellegPillEl = event.target.closest('[data-heroes-echelleg-pill]');
    if (heroesEchellegPillEl) {
      const step = Number(heroesEchellegPillEl.dataset.echellegStep || '0') % 2;
      heroesEchellegPillEl.dataset.echellegStep = String((step + 1) % 2);
      heroesEchellegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEchellegraphRotundaClaspSonnet(0);
      const summary = '✦ 新唤醒的每位伙伴出战时，均自动完整继承骨骼工坊已点亮的全部永久技能等级。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalEchellegPillEl = event.target.closest('[data-tactical-echelleg-pill]');
    if (tacticalEchellegPillEl) {
      const step = Number(tacticalEchellegPillEl.dataset.echellegStep || '0') % 2;
      tacticalEchellegPillEl.dataset.echellegStep = String((step + 1) % 2);
      tacticalEchellegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEchellegraphRotundaClaspSonnet(2);
      const summary = '✦ 背包内备有复活十字章时，角色生命归零瞬间将自动触发满状态复苏，无需手动按键。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamEchellegPillEl = event.target.closest('[data-dream-echelleg-pill]');
    if (dreamEchellegPillEl) {
      const step = Number(dreamEchellegPillEl.dataset.echellegStep || '0') % 2;
      dreamEchellegPillEl.dataset.echellegStep = String((step + 1) % 2);
      dreamEchellegPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEchellegraphRotundaClaspSonnet(5);
      const summary = '✦ 羽毛护符、星辰罗盘与萤火糖果在随身邮包中的持有上限完全开放，可按需充裕储备。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesAstropolarPillEl = event.target.closest('[data-bones-astropolar-pill]');
    if (bonesAstropolarPillEl) {
      const step = Number(bonesAstropolarPillEl.dataset.astropolarStep || '0') % 2;
      bonesAstropolarPillEl.dataset.astropolarStep = String((step + 1) % 2);
      bonesAstropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstropolarimeterPavilionClaspOde(0);
      const summary = '✦ 骨片发放全程受本地原子变更锁保护，多页签同时运行亦绝不发生余额覆盖。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustAstropolarPillEl = event.target.closest('[data-stardust-astropolar-pill]');
    if (stardustAstropolarPillEl) {
      const step = Number(stardustAstropolarPillEl.dataset.astropolarStep || '0') % 2;
      stardustAstropolarPillEl.dataset.astropolarStep = String((step + 1) % 2);
      stardustAstropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstropolarimeterPavilionClaspOde(3);
      const summary = '✦ 星砂入账同样走统一原子投递锁与对账投影，确保每一枚星砂精准落盘。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutAstropolarPillEl = event.target.closest('[data-checkout-astropolar-pill]');
    if (checkoutAstropolarPillEl) {
      const step = Number(checkoutAstropolarPillEl.dataset.astropolarStep || '0') % 2;
      checkoutAstropolarPillEl.dataset.astropolarStep = String((step + 1) % 2);
      checkoutAstropolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getAstropolarimeterPavilionClaspOde(5);
      const summary = '✦ 收银台打开期间支持按下键盘 Esc 键一键安全退回商品列表，全键盘操控顺畅无阻。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyZeemanogPillEl = event.target.closest('[data-daily-zeemanog-pill]');
    if (dailyZeemanogPillEl) {
      const step = Number(dailyZeemanogPillEl.dataset.zeemanogStep || '0') % 2;
      dailyZeemanogPillEl.dataset.zeemanogStep = String((step + 1) % 2);
      dailyZeemanogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getZeemanographBelfryClaspSonnet(0);
      const summary = '✦ 当日星礼签收后按钮立即切换为已签收禁用态，清晰提示明日续领不产生干扰。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipZeemanogPillEl = event.target.closest('[data-vip-zeemanog-pill]');
    if (vipZeemanogPillEl) {
      const step = Number(vipZeemanogPillEl.dataset.zeemanogStep || '0') % 2;
      vipZeemanogPillEl.dataset.zeemanogStep = String((step + 1) % 2);
      vipZeemanogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getZeemanographBelfryClaspSonnet(2);
      const summary = '✦ 每档贵宾里程碑礼遇领取后即刻写入持久存档并标记已领徽记，账目清晰可溯。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassZeemanogPillEl = event.target.closest('[data-starpass-zeemanog-pill]');
    if (starpassZeemanogPillEl) {
      const step = Number(starpassZeemanogPillEl.dataset.zeemanogStep || '0') % 2;
      starpassZeemanogPillEl.dataset.zeemanogStep = String((step + 1) % 2);
      starpassZeemanogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getZeemanographBelfryClaspSonnet(5);
      const summary = '✦ 月卡尚未到期前提前续购，新增 30 日有效期将在原剩余天数基础上全额累加顺延。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesChronomicromPillEl = event.target.closest('[data-bundles-chronomicrom-pill]');
    if (bundlesChronomicromPillEl) {
      const step = Number(bundlesChronomicromPillEl.dataset.chronomicromStep || '0') % 2;
      bundlesChronomicromPillEl.dataset.chronomicromStep = String((step + 1) % 2);
      bundlesChronomicromPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChronomicrometerBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包不设终身单次限购锁，每次购入内含双币与道具均按单全额累加发放。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopChronomicromPillEl = event.target.closest('[data-workshop-chronomicrom-pill]');
    if (workshopChronomicromPillEl) {
      const step = Number(workshopChronomicromPillEl.dataset.chronomicromStep || '0') % 2;
      workshopChronomicromPillEl.dataset.chronomicromStep = String((step + 1) % 2);
      workshopChronomicromPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChronomicrometerBelvedereClaspCanticle(2);
      const summary = '✦ 骨骼工坊所有永久技能升级均无建造倒计时或冷却等待，点击瞬间完成升阶。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersChronomicromPillEl = event.target.closest('[data-orders-chronomicrom-pill]');
    if (ordersChronomicromPillEl) {
      const step = Number(ordersChronomicromPillEl.dataset.chronomicromStep || '0') % 2;
      ordersChronomicromPillEl.dataset.chronomicromStep = String((step + 1) % 2);
      ordersChronomicromPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChronomicrometerBelvedereClaspCanticle(4);
      const summary = '✦ 每条订单卡片均完整展示商品名称、精确人民币金额、单号与实时核销进度。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesHeliometrogPillEl = event.target.closest('[data-heroes-heliometrog-pill]');
    if (heroesHeliometrogPillEl) {
      const step = Number(heroesHeliometrogPillEl.dataset.heliometrogStep || '0') % 2;
      heroesHeliometrogPillEl.dataset.heliometrogStep = String((step + 1) % 2);
      heroesHeliometrogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliometrographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴名录右上角实时统计已唤醒人数与全员总数，收集进度一目了然。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalHeliometrogPillEl = event.target.closest('[data-tactical-heliometrog-pill]');
    if (tacticalHeliometrogPillEl) {
      const step = Number(tacticalHeliometrogPillEl.dataset.heliometrogStep || '0') % 2;
      tacticalHeliometrogPillEl.dataset.heliometrogStep = String((step + 1) % 2);
      tacticalHeliometrogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliometrographRotundaClaspSonnet(2);
      const summary = '✦ 每次使用骨片或星砂兑换战术道具后，卡片持有余量与顶部钱包数值即刻同帧更新。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamHeliometrogPillEl = event.target.closest('[data-dream-heliometrog-pill]');
    if (dreamHeliometrogPillEl) {
      const step = Number(dreamHeliometrogPillEl.dataset.heliometrogStep || '0') % 2;
      dreamHeliometrogPillEl.dataset.heliometrogStep = String((step + 1) % 2);
      dreamHeliometrogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliometrographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物不仅支持六幕主线与十幕节日，在旅途番外与返场探索中亦同样随时护航。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesDopplerogPillEl = event.target.closest('[data-bones-dopplerog-pill]');
    if (bonesDopplerogPillEl) {
      const step = Number(bonesDopplerogPillEl.dataset.dopplerogStep || '0') % 2;
      bonesDopplerogPillEl.dataset.dopplerogStep = String((step + 1) % 2);
      bonesDopplerogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getDopplerographPavilionClaspOde(0);
      const summary = '✦ 骨片核销入账瞬间，同屏骨骼工坊与一键智能强化按钮状态将自动重算并即时点亮。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustDopplerogPillEl = event.target.closest('[data-stardust-dopplerog-pill]');
    if (stardustDopplerogPillEl) {
      const step = Number(stardustDopplerogPillEl.dataset.dopplerogStep || '0') % 2;
      stardustDopplerogPillEl.dataset.dopplerogStep = String((step + 1) % 2);
      stardustDopplerogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getDopplerographPavilionClaspOde(3);
      const summary = '✦ 星砂核销入账瞬间，同屏伙伴唤醒、战术道具与解谜奇物的星砂兑换项将同步激活可点。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutDopplerogPillEl = event.target.closest('[data-checkout-dopplerog-pill]');
    if (checkoutDopplerogPillEl) {
      const step = Number(checkoutDopplerogPillEl.dataset.dopplerogStep || '0') % 2;
      checkoutDopplerogPillEl.dataset.dopplerogStep = String((step + 1) % 2);
      checkoutDopplerogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getDopplerographPavilionClaspOde(5);
      const summary = '✦ 关闭收银台或商城弹窗时后台查单轮询立即彻底停止，实战帧率零后台资源占用。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyEtalonogPillEl = event.target.closest('[data-daily-etalonog-pill]');
    if (dailyEtalonogPillEl) {
      const step = Number(dailyEtalonogPillEl.dataset.etalonogStep || '0') % 2;
      dailyEtalonogPillEl.dataset.etalonogStep = String((step + 1) % 2);
      dailyEtalonogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEtalonographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼四档轮次条对今日所处档位自动点亮高亮边框，下一档待领补给一目了然。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipEtalonogPillEl = event.target.closest('[data-vip-etalonog-pill]');
    if (vipEtalonogPillEl) {
      const step = Number(vipEtalonogPillEl.dataset.etalonogStep || '0') % 2;
      vipEtalonogPillEl.dataset.etalonogStep = String((step + 1) % 2);
      vipEtalonogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEtalonographBelfryClaspSonnet(2);
      const summary = '✦ 贵宾累充达成最高星阶后进度条自动定格为满格荣耀金辉，不再显示冗余差额提示。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassEtalonogPillEl = event.target.closest('[data-starpass-etalonog-pill]');
    if (starpassEtalonogPillEl) {
      const step = Number(starpassEtalonogPillEl.dataset.etalonogStep || '0') % 2;
      starpassEtalonogPillEl.dataset.etalonogStep = String((step + 1) % 2);
      starpassEtalonogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getEtalonographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡状态栏实时展示当前剩余有效天数与今日津贴签收状态，周期账目透明直观。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesChromospherogPillEl = event.target.closest('[data-bundles-chromospherog-pill]');
    if (bundlesChromospherogPillEl) {
      const step = Number(bundlesChromospherogPillEl.dataset.chromospherogStep || '0') % 2;
      bundlesChromospherogPillEl.dataset.chromospherogStep = String((step + 1) % 2);
      bundlesChromospherogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChromospherographBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包采用单品一键直拉起收银台设计，无需繁琐凑单或清空购物车，即选即扫。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopChromospherogPillEl = event.target.closest('[data-workshop-chromospherog-pill]');
    if (workshopChromospherogPillEl) {
      const step = Number(workshopChromospherogPillEl.dataset.chromospherogStep || '0') % 2;
      workshopChromospherogPillEl.dataset.chromospherogStep = String((step + 1) % 2);
      workshopChromospherogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChromospherographBelvedereClaspCanticle(2);
      const summary = '✦ 工坊每张技能卡均配备可视星格点阵，已点亮阶数与距离满阶剩余格数一目了然。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersChromospherogPillEl = event.target.closest('[data-orders-chromospherog-pill]');
    if (ordersChromospherogPillEl) {
      const step = Number(ordersChromospherogPillEl.dataset.chromospherogStep || '0') % 2;
      ordersChromospherogPillEl.dataset.chromospherogStep = String((step + 1) % 2);
      ordersChromospherogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getChromospherographBelvedereClaspCanticle(4);
      const summary = '✦ 尚未产生充值记录时订单区仅保留轻量单行提示，零冗余空表占位保持界面清爽。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesAberratogPillEl = event.target.closest('[data-heroes-aberratog-pill]');
    if (heroesAberratogPillEl) {
      const step = Number(heroesAberratogPillEl.dataset.aberratogStep || '0') % 2;
      heroesAberratogPillEl.dataset.aberratogStep = String((step + 1) % 2);
      heroesAberratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAberratographRotundaClaspSonnet(0);
      const summary = '✦ 唤醒任意新伙伴后系统自动将其设为当前出战角色，开局即可直接体验专属武器无需二次切换。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalAberratogPillEl = event.target.closest('[data-tactical-aberratog-pill]');
    if (tacticalAberratogPillEl) {
      const step = Number(tacticalAberratogPillEl.dataset.aberratogStep || '0') % 2;
      tacticalAberratogPillEl.dataset.aberratogStep = String((step + 1) % 2);
      tacticalAberratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAberratographRotundaClaspSonnet(2);
      const summary = '✦ 每件战术补给均同时提供骨片与星砂两条独立兑换通道，任选充裕币种即可一键补货。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamAberratogPillEl = event.target.closest('[data-dream-aberratog-pill]');
    if (dreamAberratogPillEl) {
      const step = Number(dreamAberratogPillEl.dataset.aberratogStep || '0') % 2;
      dreamAberratogPillEl.dataset.aberratogStep = String((step + 1) % 2);
      dreamAberratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAberratographRotundaClaspSonnet(5);
      const summary = '✦ 即使在《快乐biubiubiu》入口开启商城，亦可提前兑换解谜奇物直接存入《掀起你的头盖骨》随身邮包。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesNutatogPillEl = event.target.closest('[data-bones-nutatog-pill]');
    if (bonesNutatogPillEl) {
      const step = Number(bonesNutatogPillEl.dataset.nutatogStep || '0') % 2;
      bonesNutatogPillEl.dataset.nutatogStep = String((step + 1) % 2);
      bonesNutatogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getNutatographPavilionClaspOde(0);
      const summary = '✦ 骨片余额、首充赠额与强化消耗均采用标准中文千分位分隔展示，大额账目一眼读清。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustNutatogPillEl = event.target.closest('[data-stardust-nutatog-pill]');
    if (stardustNutatogPillEl) {
      const step = Number(stardustNutatogPillEl.dataset.nutatogStep || '0') % 2;
      stardustNutatogPillEl.dataset.nutatogStep = String((step + 1) % 2);
      stardustNutatogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getNutatographPavilionClaspOde(3);
      const summary = '✦ 星砂当前储蓄与各档直充双倍额度同样采用中文千分位清晰排版，零位数误判风险。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutNutatogPillEl = event.target.closest('[data-checkout-nutatog-pill]');
    if (checkoutNutatogPillEl) {
      const step = Number(checkoutNutatogPillEl.dataset.nutatogStep || '0') % 2;
      checkoutNutatogPillEl.dataset.nutatogStep = String((step + 1) % 2);
      checkoutNutatogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getNutatographPavilionClaspOde(5);
      const summary = '✦ 唤起微信扫码收银台时键盘焦点自动定位至返回控制项，全面契合无障碍焦点引导规范。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyLibratogPillEl = event.target.closest('[data-daily-libratog-pill]');
    if (dailyLibratogPillEl) {
      const step = Number(dailyLibratogPillEl.dataset.libratogStep || '0') % 2;
      dailyLibratogPillEl.dataset.libratogStep = String((step + 1) % 2);
      dailyLibratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getLibratographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼顶栏实时展示当前累计签到总天数，每次签收后徽章计数同帧跃升。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipLibratogPillEl = event.target.closest('[data-vip-libratog-pill]');
    if (vipLibratogPillEl) {
      const step = Number(vipLibratogPillEl.dataset.libratogStep || '0') % 2;
      vipLibratogPillEl.dataset.libratogStep = String((step + 1) % 2);
      vipLibratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getLibratographBelfryClaspSonnet(2);
      const summary = '✦ 贵宾里程碑每档条目均同步展示并附带完整礼单汇总提示，未达标前亦可提前查阅全套回馈。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassLibratogPillEl = event.target.closest('[data-starpass-libratog-pill]');
    if (starpassLibratogPillEl) {
      const step = Number(starpassLibratogPillEl.dataset.libratogStep || '0') % 2;
      starpassLibratogPillEl.dataset.libratogStep = String((step + 1) % 2);
      starpassLibratogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getLibratographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡每日津贴单次签收即可同时入账生存骨片与解谜星砂，双端进度同步受益。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesPrecessiogPillEl = event.target.closest('[data-bundles-precessiog-pill]');
    if (bundlesPrecessiogPillEl) {
      const step = Number(bundlesPrecessiogPillEl.dataset.precessiogStep || '0') % 2;
      bundlesPrecessiogPillEl.dataset.precessiogStep = String((step + 1) % 2);
      bundlesPrecessiogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPrecessiographBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包首次核销后首充角标自动切换为标准实得明细，复购预期透明无误导。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopPrecessiogPillEl = event.target.closest('[data-workshop-precessiog-pill]');
    if (workshopPrecessiogPillEl) {
      const step = Number(workshopPrecessiogPillEl.dataset.precessiogStep || '0') % 2;
      workshopPrecessiogPillEl.dataset.precessiogStep = String((step + 1) % 2);
      workshopPrecessiogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPrecessiographBelvedereClaspCanticle(2);
      const summary = '✦ 一键智能强化会自动筛选当前未满阶技能中骨片消耗最低的一项并预显名称与价格。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersPrecessiogPillEl = event.target.closest('[data-orders-precessiog-pill]');
    if (ordersPrecessiogPillEl) {
      const step = Number(ordersPrecessiogPillEl.dataset.precessiogStep || '0') % 2;
      ordersPrecessiogPillEl.dataset.precessiogStep = String((step + 1) % 2);
      ordersPrecessiogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getPrecessiographBelvedereClaspCanticle(4);
      const summary = '✦ 历史订单列表默认按创建时间最新倒序顶置呈现，刚完成的核销记录无需翻滚立即可见。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesOccultogPillEl = event.target.closest('[data-heroes-occultog-pill]');
    if (heroesOccultogPillEl) {
      const step = Number(heroesOccultogPillEl.dataset.occultogStep || '0') % 2;
      heroesOccultogPillEl.dataset.occultogStep = String((step + 1) % 2);
      heroesOccultogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOccultographRotundaClaspSonnet(0);
      const summary = '✦ 已唤醒伙伴卡面自动收起购买按钮并切换为已唤醒常驻徽记，彻底杜绝重复扣除货币。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalOccultogPillEl = event.target.closest('[data-tactical-occultog-pill]');
    if (tacticalOccultogPillEl) {
      const step = Number(tacticalOccultogPillEl.dataset.occultogStep || '0') % 2;
      tacticalOccultogPillEl.dataset.occultogStep = String((step + 1) % 2);
      tacticalOccultogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOccultographRotundaClaspSonnet(2);
      const summary = '✦ 战术道具双币按钮实时比对当前骨片与星砂余额，不足对应额度的通道自动置灰防误触。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamOccultogPillEl = event.target.closest('[data-dream-occultog-pill]');
    if (dreamOccultogPillEl) {
      const step = Number(dreamOccultogPillEl.dataset.occultogStep || '0') % 2;
      dreamOccultogPillEl.dataset.occultogStep = String((step + 1) % 2);
      dreamOccultogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getOccultographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物卡片实时校验当前星砂储蓄，余额未达单价时兑换按钮自动置灰保护现有星砂。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesGranulogPillEl = event.target.closest('[data-bones-granulog-pill]');
    if (bonesGranulogPillEl) {
      const step = Number(bonesGranulogPillEl.dataset.granulogStep || '0') % 2;
      bonesGranulogPillEl.dataset.granulogStep = String((step + 1) % 2);
      bonesGranulogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getGranulographPavilionClaspOde(0);
      const summary = '✦ 骨片直充各档由轻量体验档至尊享档阶梯排布，基础额与赠送额逐档公开明列。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustGranulogPillEl = event.target.closest('[data-stardust-granulog-pill]');
    if (stardustGranulogPillEl) {
      const step = Number(stardustGranulogPillEl.dataset.granulogStep || '0') % 2;
      stardustGranulogPillEl.dataset.granulogStep = String((step + 1) % 2);
      stardustGranulogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getGranulographPavilionClaspOde(3);
      const summary = '✦ 星砂直充各档阶梯清晰覆盖单件奇物补差与全套储备需求，每档独立首充互不影响。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutGranulogPillEl = event.target.closest('[data-checkout-granulog-pill]');
    if (checkoutGranulogPillEl) {
      const step = Number(checkoutGranulogPillEl.dataset.granulogStep || '0') % 2;
      checkoutGranulogPillEl.dataset.granulogStep = String((step + 1) % 2);
      checkoutGranulogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getGranulographPavilionClaspOde(5);
      const summary = '✦ 收银台面板同屏清晰展示当前商品名称、人民币实付金额与唯一商户订单号，方便即时核对。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyFaculogPillEl = event.target.closest('[data-daily-faculog-pill]');
    if (dailyFaculogPillEl) {
      const step = Number(dailyFaculogPillEl.dataset.faculogStep || '0') % 2;
      dailyFaculogPillEl.dataset.faculogStep = String((step + 1) % 2);
      dailyFaculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getFaculographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼四档轮次卡面逐格公开当日骨片与星砂入账数额，签收前后收益预期一目了然。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipFaculogPillEl = event.target.closest('[data-vip-faculog-pill]');
    if (vipFaculogPillEl) {
      const step = Number(vipFaculogPillEl.dataset.faculogStep || '0') % 2;
      vipFaculogPillEl.dataset.faculogStep = String((step + 1) % 2);
      vipFaculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getFaculographBelfryClaspSonnet(2);
      const summary = '✦ 贵宾里程碑一旦达到对应累充门槛立即点亮可领取高亮态并浮现一键领奖按钮，绝不遗漏。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassFaculogPillEl = event.target.closest('[data-starpass-faculog-pill]');
    if (starpassFaculogPillEl) {
      const step = Number(starpassFaculogPillEl.dataset.faculogStep || '0') % 2;
      starpassFaculogPillEl.dataset.faculogStep = String((step + 1) % 2);
      starpassFaculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getFaculographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡在开通前即完整公开立得奖励与连续 30 日每日津贴明细，先算清收益再安心选购。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesAsteroseismogPillEl = event.target.closest('[data-bundles-asteroseismog-pill]');
    if (bundlesAsteroseismogPillEl) {
      const step = Number(bundlesAsteroseismogPillEl.dataset.asteroseismogStep || '0') % 2;
      bundlesAsteroseismogPillEl.dataset.asteroseismogStep = String((step + 1) % 2);
      bundlesAsteroseismogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAsteroseismographBelvedereClaspCanticle(0);
      const summary = '✦ 商城全部礼包与直充档位底层统一按整数人民币分精确记账并格式化为元制展示，杜绝浮点分差。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopAsteroseismogPillEl = event.target.closest('[data-workshop-asteroseismog-pill]');
    if (workshopAsteroseismogPillEl) {
      const step = Number(workshopAsteroseismogPillEl.dataset.asteroseismogStep || '0') % 2;
      workshopAsteroseismogPillEl.dataset.asteroseismogStep = String((step + 1) % 2);
      workshopAsteroseismogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAsteroseismographBelvedereClaspCanticle(2);
      const summary = '✦ 骨骼工坊每张未满阶技能卡的操作按钮均精确标示升至下一等级所需的骨片数额，预算规划直观省心。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersAsteroseismogPillEl = event.target.closest('[data-orders-asteroseismog-pill]');
    if (ordersAsteroseismogPillEl) {
      const step = Number(ordersAsteroseismogPillEl.dataset.asteroseismogStep || '0') % 2;
      ordersAsteroseismogPillEl.dataset.asteroseismogStep = String((step + 1) % 2);
      ordersAsteroseismogPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAsteroseismographBelvedereClaspCanticle(4);
      const summary = '✦ 历史订单列表中每笔已核销记录均以独立徽记列明该单实际发放的骨片、星砂与月卡天数。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesAstroluminogPillEl = event.target.closest('[data-heroes-astroluminog-pill]');
    if (heroesAstroluminogPillEl) {
      const step = Number(heroesAstroluminogPillEl.dataset.astroluminogStep || '0') % 2;
      heroesAstroluminogPillEl.dataset.astroluminogStep = String((step + 1) % 2);
      heroesAstroluminogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstroluminographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒区每张角色卡均公开展示初始专属兵器名称与战斗特长，唤醒前即可清晰对比定位。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalAstroluminogPillEl = event.target.closest('[data-tactical-astroluminog-pill]');
    if (tacticalAstroluminogPillEl) {
      const step = Number(tacticalAstroluminogPillEl.dataset.astroluminogStep || '0') % 2;
      tacticalAstroluminogPillEl.dataset.astroluminogStep = String((step + 1) % 2);
      tacticalAstroluminogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstroluminographRotundaClaspSonnet(2);
      const summary = '✦ 战术道具仅在《快乐biubiubiu》实战局内且库存大于零时才浮现立即施放按钮，大厅备货绝不空放浪费。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamAstroluminogPillEl = event.target.closest('[data-dream-astroluminog-pill]');
    if (dreamAstroluminogPillEl) {
      const step = Number(dreamAstroluminogPillEl.dataset.astroluminogStep || '0') % 2;
      dreamAstroluminogPillEl.dataset.astroluminogStep = String((step + 1) % 2);
      dreamAstroluminogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstroluminographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物仅在《掀起你的头盖骨》关卡进行中才呈现立即使用入口，非关卡状态下安心囤积零误耗。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesSpiculogPillEl = event.target.closest('[data-bones-spiculog-pill]');
    if (bonesSpiculogPillEl) {
      const step = Number(bonesSpiculogPillEl.dataset.spiculogStep || '0') % 2;
      bonesSpiculogPillEl.dataset.spiculogStep = String((step + 1) % 2);
      bonesSpiculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSpiculographPavilionClaspOde(0);
      const summary = '✦ 骨片单档完成首次双倍核销后，该档卡面首充双倍角标立即自动收起并保留未首充档位提示。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustSpiculogPillEl = event.target.closest('[data-stardust-spiculog-pill]');
    if (stardustSpiculogPillEl) {
      const step = Number(stardustSpiculogPillEl.dataset.spiculogStep || '0') % 2;
      stardustSpiculogPillEl.dataset.spiculogStep = String((step + 1) % 2);
      stardustSpiculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSpiculographPavilionClaspOde(3);
      const summary = '✦ 星砂各档独立记录首充权益状态，已领双倍档位自动切换为常驻赠额说明，清晰区分未购首充档。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutSpiculogPillEl = event.target.closest('[data-checkout-spiculog-pill]');
    if (checkoutSpiculogPillEl) {
      const step = Number(checkoutSpiculogPillEl.dataset.spiculogStep || '0') % 2;
      checkoutSpiculogPillEl.dataset.spiculogStep = String((step + 1) % 2);
      checkoutSpiculogPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getSpiculographPavilionClaspOde(5);
      const summary = '✦ 微信扫码支付核销成功的同一瞬间，二维码收银浮层自动关闭并在商城顶栏播报入账明细。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyHeliotachPillEl = event.target.closest('[data-daily-heliotach-pill]');
    if (dailyHeliotachPillEl) {
      const step = Number(dailyHeliotachPillEl.dataset.heliotachStep || '0') % 2;
      dailyHeliotachPillEl.dataset.heliotachStep = String((step + 1) % 2);
      dailyHeliotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliotachographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼本轮已签收档位均显式标记完成对勾，与今日可领档、后续待领档形成三级视觉区分。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipHeliotachPillEl = event.target.closest('[data-vip-heliotach-pill]');
    if (vipHeliotachPillEl) {
      const step = Number(vipHeliotachPillEl.dataset.heliotachStep || '0') % 2;
      vipHeliotachPillEl.dataset.heliotachStep = String((step + 1) % 2);
      vipHeliotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliotachographBelfryClaspSonnet(2);
      const summary = '✦ 贵宾福利卡顶栏实时佩挂当前已解锁的最高尊享星阶徽章，每次跨档升级同帧点亮新阶位。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassHeliotachPillEl = event.target.closest('[data-starpass-heliotach-pill]');
    if (starpassHeliotachPillEl) {
      const step = Number(starpassHeliotachPillEl.dataset.heliotachStep || '0') % 2;
      starpassHeliotachPillEl.dataset.heliotachStep = String((step + 1) % 2);
      starpassHeliotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getHeliotachographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡今日津贴签收完成后按钮即时切换为已领锁定态，同时保留续期加购入口互不冲突。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesAstrotachPillEl = event.target.closest('[data-bundles-astrotach-pill]');
    if (bundlesAstrotachPillEl) {
      const step = Number(bundlesAstrotachPillEl.dataset.astrotachStep || '0') % 2;
      bundlesAstrotachPillEl.dataset.astrotachStep = String((step + 1) % 2);
      bundlesAstrotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAstrotachographBelvedereClaspCanticle(0);
      const summary = '✦ 迈入 v350.0.0 整五十里程碑，精选礼包一次核销即刻同步注入《快乐biubiubiu》骨片与《掀起你的头盖骨》星砂。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopAstrotachPillEl = event.target.closest('[data-workshop-astrotach-pill]');
    if (workshopAstrotachPillEl) {
      const step = Number(workshopAstrotachPillEl.dataset.astrotachStep || '0') % 2;
      workshopAstrotachPillEl.dataset.astrotachStep = String((step + 1) % 2);
      workshopAstrotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAstrotachographBelvedereClaspCanticle(2);
      const summary = '✦ 骨骼工坊单项技能升至顶格上限后，卡片按钮即时切换为已满级完成态，清晰指引转向其余技能。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersAstrotachPillEl = event.target.closest('[data-orders-astrotach-pill]');
    if (ordersAstrotachPillEl) {
      const step = Number(ordersAstrotachPillEl.dataset.astrotachStep || '0') % 2;
      ordersAstrotachPillEl.dataset.astrotachStep = String((step + 1) % 2);
      ordersAstrotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getAstrotachographBelvedereClaspCanticle(4);
      const summary = '✦ 商城全程监听同源 storage 账本广播，即使在另一浏览器标签页完成核销，当前窗口亦实时同步刷新。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesCoronascopPillEl = event.target.closest('[data-heroes-coronascop-pill]');
    if (heroesCoronascopPillEl) {
      const step = Number(heroesCoronascopPillEl.dataset.coronascopStep || '0') % 2;
      heroesCoronascopPillEl.dataset.coronascopStep = String((step + 1) % 2);
      heroesCoronascopPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getCoronascopographRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒列表中当前出战伙伴与其余已唤醒伙伴采用差异化徽标呈现，当前首发阵容一眼即辨。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalCoronascopPillEl = event.target.closest('[data-tactical-coronascop-pill]');
    if (tacticalCoronascopPillEl) {
      const step = Number(tacticalCoronascopPillEl.dataset.coronascopStep || '0') % 2;
      tacticalCoronascopPillEl.dataset.coronascopStep = String((step + 1) % 2);
      tacticalCoronascopPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getCoronascopographRotundaClaspSonnet(2);
      const summary = '✦ 战术道具每张卡片右上角均常驻显示当前库存件数徽标，兑换或实战施放后同帧更新数字。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamCoronascopPillEl = event.target.closest('[data-dream-coronascop-pill]');
    if (dreamCoronascopPillEl) {
      const step = Number(dreamCoronascopPillEl.dataset.coronascopStep || '0') % 2;
      dreamCoronascopPillEl.dataset.coronascopStep = String((step + 1) % 2);
      dreamCoronascopPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getCoronascopographRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物每张卡片顶栏实时映射随身邮包内对应奇物的当前余量，双入口数据零延迟对齐。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bonesPhotopolarPillEl = event.target.closest('[data-bones-photopolar-pill]');
    if (bonesPhotopolarPillEl) {
      const step = Number(bonesPhotopolarPillEl.dataset.photopolarStep || '0') % 2;
      bonesPhotopolarPillEl.dataset.photopolarStep = String((step + 1) % 2);
      bonesPhotopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotopolarigraphPavilionClaspOde(0);
      const summary = '✦ 骨片直充每张卡片同屏并列人民币实付单价与包含首充或常驻加赠在内的实得骨片总额，无需二次换算。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustPhotopolarPillEl = event.target.closest('[data-stardust-photopolar-pill]');
    if (stardustPhotopolarPillEl) {
      const step = Number(stardustPhotopolarPillEl.dataset.photopolarStep || '0') % 2;
      stardustPhotopolarPillEl.dataset.photopolarStep = String((step + 1) % 2);
      stardustPhotopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotopolarigraphPavilionClaspOde(3);
      const summary = '✦ 星砂直充卡片正面同步标明人民币实付标价与当次可入账的星砂总数，选购解谜奇物预算一目了然。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutPhotopolarPillEl = event.target.closest('[data-checkout-photopolar-pill]');
    if (checkoutPhotopolarPillEl) {
      const step = Number(checkoutPhotopolarPillEl.dataset.photopolarStep || '0') % 2;
      checkoutPhotopolarPillEl.dataset.photopolarStep = String((step + 1) % 2);
      checkoutPhotopolarPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPhotopolarigraphPavilionClaspOde(5);
      const summary = '✦ 扫码途中点击返回或按 Esc 暂离收银浮层不会丢失原单记录，随时可在「订单」页查状态或继续核销。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const dailyPlageogPillEl = event.target.closest('[data-daily-plageog-pill]');
    if (dailyPlageogPillEl) {
      const step = Number(dailyPlageogPillEl.dataset.plageogStep || '0') % 2;
      dailyPlageogPillEl.dataset.plageogStep = String((step + 1) % 2);
      dailyPlageogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPlageographBelfryClaspSonnet(0);
      const summary = '✦ 每日星礼四日轮换轨道中今日当前可签收的档位自动点亮流金高亮边框，一眼定位当日免费福利。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipPlageogPillEl = event.target.closest('[data-vip-plageog-pill]');
    if (vipPlageogPillEl) {
      const step = Number(vipPlageogPillEl.dataset.plageogStep || '0') % 2;
      vipPlageogPillEl.dataset.plageogStep = String((step + 1) % 2);
      vipPlageogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPlageographBelfryClaspSonnet(2);
      const summary = '✦ 贵宾成长条旁同步展示当前累计额度与晋升下一星阶的精确差额，满阶后自动切换为尊享圆满标识。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassPlageogPillEl = event.target.closest('[data-starpass-plageog-pill]');
    if (starpassPlageogPillEl) {
      const step = Number(starpassPlageogPillEl.dataset.plageogStep || '0') % 2;
      starpassPlageogPillEl.dataset.plageogStep = String((step + 1) % 2);
      starpassPlageogPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPlageographBelfryClaspSonnet(5);
      const summary = '✦ 星旅月卡激活期间在卡片顶栏状态徽章实时显示精确剩余有效天数，续期叠加后天数即刻同步顺延。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const bundlesSelenotachPillEl = event.target.closest('[data-bundles-selenotach-pill]');
    if (bundlesSelenotachPillEl) {
      const step = Number(bundlesSelenotachPillEl.dataset.selenotachStep || '0') % 2;
      bundlesSelenotachPillEl.dataset.selenotachStep = String((step + 1) % 2);
      bundlesSelenotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSelenotachographBelvedereClaspCanticle(0);
      const summary = '✦ 精选礼包每张卡面均将包含的骨片、星砂与补给内容拆分为独立可视化礼芯片逐项陈列，组合收益一目了然。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopSelenotachPillEl = event.target.closest('[data-workshop-selenotach-pill]');
    if (workshopSelenotachPillEl) {
      const step = Number(workshopSelenotachPillEl.dataset.selenotachStep || '0') % 2;
      workshopSelenotachPillEl.dataset.selenotachStep = String((step + 1) % 2);
      workshopSelenotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSelenotachographBelvedereClaspCanticle(2);
      const summary = '✦ 骨骼工坊每项永久技能卡片均配有分段阶数格点条，每次升级同帧点亮最新格点并同步刷新上限对比。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersSelenotachPillEl = event.target.closest('[data-orders-selenotach-pill]');
    if (ordersSelenotachPillEl) {
      const step = Number(ordersSelenotachPillEl.dataset.selenotachStep || '0') % 2;
      ordersSelenotachPillEl.dataset.selenotachStep = String((step + 1) % 2);
      ordersSelenotachPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSelenotachographBelvedereClaspCanticle(4);
      const summary = '✦ 订单列表中未核销条目提供一键调出收银码与查单入口，已发放条目自动收起支付按钮防止同单重复付款。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroesAstrogoniomPillEl = event.target.closest('[data-heroes-astrogoniom-pill]');
    if (heroesAstrogoniomPillEl) {
      const step = Number(heroesAstrogoniomPillEl.dataset.astrogoniomStep || '0') % 2;
      heroesAstrogoniomPillEl.dataset.astrogoniomStep = String((step + 1) % 2);
      heroesAstrogoniomPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstrogoniometerRotundaClaspSonnet(0);
      const summary = '✦ 伙伴唤醒分区顶栏实时统计已唤醒人数与全员阵容总数之比，每次唤醒新伙伴同帧递增进度。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const tacticalAstrogoniomPillEl = event.target.closest('[data-tactical-astrogoniom-pill]');
    if (tacticalAstrogoniomPillEl) {
      const step = Number(tacticalAstrogoniomPillEl.dataset.astrogoniomStep || '0') % 2;
      tacticalAstrogoniomPillEl.dataset.astrogoniomStep = String((step + 1) % 2);
      tacticalAstrogoniomPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstrogoniometerRotundaClaspSonnet(2);
      const summary = '✦ 战术道具每张卡片同时并列展示骨片兑换按钮与星砂兑换按钮，支持自由选用当前更充裕的货币补给。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamAstrogoniomPillEl = event.target.closest('[data-dream-astrogoniom-pill]');
    if (dreamAstrogoniomPillEl) {
      const step = Number(dreamAstrogoniomPillEl.dataset.astrogoniomStep || '0') % 2;
      dreamAstrogoniomPillEl.dataset.astrogoniomStep = String((step + 1) % 2);
      dreamAstrogoniomPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getAstrogoniometerRotundaClaspSonnet(5);
      const summary = '✦ 解谜奇物每张卡片正面清晰列明在主线剧场与十大节日关卡中的具体辅助作用，无需展开二级弹窗。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const commerceAstroPillEl = event.target.closest('[data-commerce-astro-pill]');
    if (commerceAstroPillEl) {
      const step = Number(commerceAstroPillEl.dataset.commerceAstroPill || '0') % 2;
      commerceAstroPillEl.dataset.commerceAstroPill = String((step + 1) % 2);
      commerceAstroPillEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getAstrographBelvedereHairpinAnthem(0);
      const summary = '✦ 迈入 v280.0.0 里程碑版本，《掀起你的头盖骨》与《快乐biubiubiu》共享同一本地星图账本与无障碍交互体系。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const commerceWalletAstroEl = event.target.closest('[data-commerce-wallet-astro]');
    if (commerceWalletAstroEl) {
      const step = Number(commerceWalletAstroEl.dataset.commerceWalletAstro || '0') % 2;
      commerceWalletAstroEl.dataset.commerceWalletAstro = String((step + 1) % 2);
      commerceWalletAstroEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getAstrographBelvedereHairpinAnthem(3);
      const summary = '✦ 骨片与星砂的每次增减均在 Web Locks 互斥事务内读取最新落盘快照后再写入，确保跨页强一致。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const checkoutHeadAstroEl = event.target.closest('[data-checkout-head-astro]');
    if (checkoutHeadAstroEl) {
      const step = Number(checkoutHeadAstroEl.dataset.checkoutHeadAstro || '0') % 2;
      checkoutHeadAstroEl.dataset.checkoutHeadAstro = String((step + 1) % 2);
      checkoutHeadAstroEl.setAttribute('aria-pressed', String(step === 0));
      const anthem = getAstrographBelvedereHairpinAnthem(5);
      const summary = '✦ 临时关闭扫码浮层不会作废进行中的微信订单，随时可在「订单」分类一键恢复原二维码或查收状态。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const skillCardAtomicEl = event.target.closest('[data-skill-card-atomic]');
    if (skillCardAtomicEl) {
      const step = Number(skillCardAtomicEl.dataset.snapStep || '0') % 2;
      skillCardAtomicEl.dataset.snapStep = String((step + 1) % 2);
      skillCardAtomicEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getPhotoheliographArchwayPinChant(0);
      const summary = '✦ 骨骼工坊每项技能等级均实时定格写入本地存档快照，跨版本升级或重开页面永久保持最高已达阶数。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const orderRowSnapEl = event.target.closest('[data-order-row-snap]');
    if (orderRowSnapEl) {
      const step = Number(orderRowSnapEl.dataset.snapStep || '0') % 2;
      orderRowSnapEl.dataset.snapStep = String((step + 1) % 2);
      orderRowSnapEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getPhotoheliographArchwayPinChant(2);
      const summary = '✦ 每笔微信支付订单均在本地存档保留完整回执快照与发放状态，打开订单页即可随时追溯核对。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const ordersLegacySnapEl = event.target.closest('[data-orders-legacy-snap]');
    if (ordersLegacySnapEl) {
      const step = Number(ordersLegacySnapEl.dataset.ordersLegacySnap || '0') % 2;
      ordersLegacySnapEl.dataset.ordersLegacySnap = String((step + 1) % 2);
      ordersLegacySnapEl.setAttribute('aria-pressed', String(step === 0));
      const chant = getPhotoheliographArchwayPinChant(4);
      const summary = '✦ 旧版收银记录以独立只读分区妥善留存，既不干扰新版受信订单核销，亦完整保留既有存档道具。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const starpassSpecPillEl = event.target.closest('[data-starpass-spec-pill]');
    if (starpassSpecPillEl) {
      const step = Number(starpassSpecPillEl.dataset.starpassSpecPill || '0') % 2;
      starpassSpecPillEl.dataset.starpassSpecPill = String((step + 1) % 2);
      starpassSpecPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectrophotometerDomeClaspSonnet(1);
      const summary = '✦ 星旅月卡将开通立得额度与 30 日每日津贴分项独立列示并分别记账，权益构成一目了然。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const checkoutSpecPillEl = event.target.closest('[data-checkout-spec-pill]');
    if (checkoutSpecPillEl) {
      const step = Number(checkoutSpecPillEl.dataset.checkoutSpecPill || '0') % 2;
      checkoutSpecPillEl.dataset.checkoutSpecPill = String((step + 1) % 2);
      checkoutSpecPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectrophotometerDomeClaspSonnet(3);
      const summary = '✦ 收银台同屏完整呈现收款商户名称、微信订单编号与应付人民币分值，扫码前后随时可核。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const checkoutAtomicPillEl = event.target.closest('[data-checkout-atomic-pill]');
    if (checkoutAtomicPillEl) {
      const step = Number(checkoutAtomicPillEl.dataset.checkoutAtomicPill || '0') % 2;
      checkoutAtomicPillEl.dataset.checkoutAtomicPill = String((step + 1) % 2);
      checkoutAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getSpectrophotometerDomeClaspSonnet(5);
      const summary = '✦ 任一游戏标签页完成收银核销落盘后，通过本地存储广播让双游打开页面自动同频刷新余额。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const commerceCardAtomicEl = event.target.closest('[data-commerce-card-atomic]');
    if (commerceCardAtomicEl) {
      const step = Number(commerceCardAtomicEl.dataset.atomicStep || '0') % 2;
      commerceCardAtomicEl.dataset.atomicStep = String((step + 1) % 2);
      commerceCardAtomicEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getMicrodensitometerBelfryClaspHymn(0);
      const summary = '✦ 每档补给商品均以分（1/100 元）为整数精度与服务端订单回执严格比对，杜绝浮点舍入偏差。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const dailyAtomicPillEl = event.target.closest('[data-daily-atomic-pill]');
    if (dailyAtomicPillEl) {
      const step = Number(dailyAtomicPillEl.dataset.dailyAtomicPill || '0') % 2;
      dailyAtomicPillEl.dataset.dailyAtomicPill = String((step + 1) % 2);
      dailyAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getMicrodensitometerBelfryClaspHymn(2);
      const summary = '✦ 每日免费签到在单次本地锁事务内同步写入当日签收标记、连签天数与双币奖励，绝无漏记。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const vipAtomicPillEl = event.target.closest('[data-vip-atomic-pill]');
    if (vipAtomicPillEl) {
      const step = Number(vipAtomicPillEl.dataset.vipAtomicPill || '0') % 2;
      vipAtomicPillEl.dataset.vipAtomicPill = String((step + 1) % 2);
      vipAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getMicrodensitometerBelfryClaspHymn(4);
      const summary = '✦ 摘星贵宾各档阶回馈均按档位唯一标识幂等登记，达标未领长期保留、已领绝不重扣或遗漏。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const heroAtomicPillEl = event.target.closest('[data-hero-atomic-pill]');
    if (heroAtomicPillEl) {
      const step = Number(heroAtomicPillEl.dataset.heroAtomicPill || '0') % 2;
      heroAtomicPillEl.dataset.heroAtomicPill = String((step + 1) % 2);
      heroAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getNephelometerPavilionStudBallad(1);
      const summary = '✦ 星际伙伴唤醒时在同一本地事务锁内同步扣减骨片并写入永久解锁名录，当场即可切换出战。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const stardustAtomicPillEl = event.target.closest('[data-stardust-atomic-pill]');
    if (stardustAtomicPillEl) {
      const step = Number(stardustAtomicPillEl.dataset.stardustAtomicPill || '0') % 2;
      stardustAtomicPillEl.dataset.stardustAtomicPill = String((step + 1) % 2);
      stardustAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getNephelometerPavilionStudBallad(3);
      const summary = '✦ 星砂直充的基础星砂与首充翻倍礼遇在同一笔到账快照内合并落盘，双端邮包即时可见。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const dreamAtomicPillEl = event.target.closest('[data-dream-atomic-pill]');
    if (dreamAtomicPillEl) {
      const step = Number(dreamAtomicPillEl.dataset.dreamAtomicPill || '0') % 2;
      dreamAtomicPillEl.dataset.dreamAtomicPill = String((step + 1) % 2);
      dreamAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getNephelometerPavilionStudBallad(5);
      const summary = '✦ 解谜奇物兑换时原子完成星砂扣减与随身邮包库存累加，顶部礼物栏与关卡内当场同步可用。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const bonesAtomicPillEl = event.target.closest('[data-bones-atomic-pill]');
    if (bonesAtomicPillEl) {
      const step = Number(bonesAtomicPillEl.dataset.bonesAtomicPill || '0') % 2;
      bonesAtomicPillEl.dataset.bonesAtomicPill = String((step + 1) % 2);
      bonesAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSpectroheliographRotundaRingCanticle(0);
      const summary = '✦ 骨片直充的基础额度与首充双倍加赠在同一笔核销事务中一次性合并入账，无需二次申领。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopAtomicPillEl = event.target.closest('[data-workshop-atomic-pill]');
    if (workshopAtomicPillEl) {
      const step = Number(workshopAtomicPillEl.dataset.workshopAtomicPill || '0') % 2;
      workshopAtomicPillEl.dataset.workshopAtomicPill = String((step + 1) % 2);
      workshopAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSpectroheliographRotundaRingCanticle(2);
      const summary = '✦ 骨骼工坊每次强化均在单次互斥锁事务内同步完成骨片扣减与技能等级写入，断电重开亦不回档。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const tacticalAtomicPillEl = event.target.closest('[data-tactical-atomic-pill]');
    if (tacticalAtomicPillEl) {
      const step = Number(tacticalAtomicPillEl.dataset.tacticalAtomicPill || '0') % 2;
      tacticalAtomicPillEl.dataset.tacticalAtomicPill = String((step + 1) % 2);
      tacticalAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getSpectroheliographRotundaRingCanticle(4);
      const summary = '✦ 战术道具无论使用骨片或星砂兑换，均在当前帧原子完成扣币与库存递增，局内快捷键立即可用。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const starpassAtomicPillEl = event.target.closest('[data-starpass-atomic-pill]');
    if (starpassAtomicPillEl) {
      const step = Number(starpassAtomicPillEl.dataset.starpassAtomicPill || '0') % 2;
      starpassAtomicPillEl.dataset.starpassAtomicPill = String((step + 1) % 2);
      starpassAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getBlinkComparatorPavilionBuckleOde(1);
      const summary = '✦ 月卡每日津贴领取前后均经双帧本地账本比对与日期戳校验，确保骨片与星砂分毫不差入账。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const bundlesAtomicPillEl = event.target.closest('[data-bundles-atomic-pill]');
    if (bundlesAtomicPillEl) {
      const step = Number(bundlesAtomicPillEl.dataset.bundlesAtomicPill || '0') % 2;
      bundlesAtomicPillEl.dataset.bundlesAtomicPill = String((step + 1) % 2);
      bundlesAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getBlinkComparatorPavilionBuckleOde(3);
      const summary = '✦ 精选礼包内含的骨片、星砂与奇物在同一本地事务帧内原子入仓，绝无半途缺项。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const ordersAtomicPillEl = event.target.closest('[data-orders-atomic-pill]');
    if (ordersAtomicPillEl) {
      const step = Number(ordersAtomicPillEl.dataset.ordersAtomicPill || '0') % 2;
      ordersAtomicPillEl.dataset.ordersAtomicPill = String((step + 1) % 2);
      ordersAtomicPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getBlinkComparatorPavilionBuckleOde(5);
      const summary = '✦ 订单核销引擎对付款回执前后两帧存档快照执行幂等比对，既防漏发亦杜绝重复入账。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const commerceDirectPillEl = event.target.closest('[data-commerce-direct-pill]');
    if (commerceDirectPillEl) {
      const step = Number(commerceDirectPillEl.dataset.commerceDirectPill || '0') % 2;
      commerceDirectPillEl.dataset.commerceDirectPill = String((step + 1) % 2);
      commerceDirectPillEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getInterferometerBridgePinPsalm(0);
      const summary = '✦ 星海补给商城由九喵自研直营，支付接口仅连接同源或同站官方 HTTPS 通道，绝不经过任何第三方代充中转。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const commerceWalletNocapEl = event.target.closest('[data-commerce-wallet-nocap]');
    if (commerceWalletNocapEl) {
      const step = Number(commerceWalletNocapEl.dataset.commerceWalletNocap || '0') % 2;
      commerceWalletNocapEl.dataset.commerceWalletNocap = String((step + 1) % 2);
      commerceWalletNocapEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getInterferometerBridgePinPsalm(2);
      const summary = '✦ 顶栏钱包中的骨片与星砂支持跨局、跨章、跨赛季长期累积储蓄，绝无闲置扣减或周期清零。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const checkoutInstantPillEl = event.target.closest('[data-checkout-instant-pill]');
    if (checkoutInstantPillEl) {
      const step = Number(checkoutInstantPillEl.dataset.checkoutInstantPill || '0') % 2;
      checkoutInstantPillEl.dataset.checkoutInstantPill = String((step + 1) % 2);
      checkoutInstantPillEl.setAttribute('aria-pressed', String(step === 0));
      const psalm = getInterferometerBridgePinPsalm(4);
      const summary = '✦ 微信服务端确认收款回执到达后，双币、奇物与月卡天数在本地共享锁保护下秒级原子写入存档。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const tacticalItemOfflineEl = event.target.closest('[data-tactical-item-offline]');
    if (tacticalItemOfflineEl) {
      const step = Number(tacticalItemOfflineEl.dataset.offlineStep || '0') % 2;
      tacticalItemOfflineEl.dataset.offlineStep = String((step + 1) % 2);
      tacticalItemOfflineEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPolarimeterBelvederePlumeSonnet(1);
      const summary = '✦ 战术道具使用本地骨片与星砂直接结算，在无网络纯单机环境下亦可随时补仓并在局内施放。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const dreamItemOfflineEl = event.target.closest('[data-dream-item-offline]');
    if (dreamItemOfflineEl) {
      const step = Number(dreamItemOfflineEl.dataset.offlineStep || '0') % 2;
      dreamItemOfflineEl.dataset.offlineStep = String((step + 1) % 2);
      dreamItemOfflineEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPolarimeterBelvederePlumeSonnet(3);
      const summary = '✦ 主线解谜奇物支持离线星砂即兑即用，断网旅途中亦能随时从随身邮包取出破关。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const orderSideNofeeEl = event.target.closest('[data-order-side-nofee]');
    if (orderSideNofeeEl) {
      const step = Number(orderSideNofeeEl.dataset.nofeeStep || '0') % 2;
      orderSideNofeeEl.dataset.nofeeStep = String((step + 1) % 2);
      orderSideNofeeEl.setAttribute('aria-pressed', String(step === 0));
      const sonnet = getPolarimeterBelvederePlumeSonnet(5);
      const summary = '✦ 历史微信订单支持不限次数免费查询状态与断线恢复入账，绝不产生任何二次扣费或手续费。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const vipInstantPillEl = event.target.closest('[data-vip-instant-pill]');
    if (vipInstantPillEl) {
      const step = Number(vipInstantPillEl.dataset.vipInstantPill || '0') % 2;
      vipInstantPillEl.dataset.vipInstantPill = String((step + 1) % 2);
      vipInstantPillEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getHelioscopeBelfryBeadBallad(0);
      const summary = '✦ 微信订单一旦核销完成即同步刷新摘星贵宾累充进度，达标档位当场点亮可立即一键领取。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const vipTierDirectEl = event.target.closest('[data-vip-tier-direct]');
    if (vipTierDirectEl) {
      const step = Number(vipTierDirectEl.dataset.directStep || '0') % 2;
      vipTierDirectEl.dataset.directStep = String((step + 1) % 2);
      vipTierDirectEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getHelioscopeBelfryBeadBallad(2);
      const summary = '✦ 领取任意摘星里程碑回馈时，骨片、星砂与奇物同步写入双游共享本地仓库，无需二次转存。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const checkoutHeadManualEl = event.target.closest('[data-checkout-head-manual]');
    if (checkoutHeadManualEl) {
      const step = Number(checkoutHeadManualEl.dataset.checkoutHeadManual || '0') % 2;
      checkoutHeadManualEl.dataset.checkoutHeadManual = String((step + 1) % 2);
      checkoutHeadManualEl.setAttribute('aria-pressed', String(step === 0));
      const ballad = getHelioscopeBelfryBeadBallad(4);
      const summary = '✦ 微信收银台仅发起本笔订单一次性二维码支付，绝不签约任何免密扣款或自动周期续费协议。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const skillCardNocdEl = event.target.closest('[data-skill-card-nocd]');
    if (skillCardNocdEl) {
      const step = Number(skillCardNocdEl.dataset.nocdStep || '0') % 2;
      skillCardNocdEl.dataset.nocdStep = String((step + 1) % 2);
      skillCardNocdEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCoronagraphDomePinCanticle(1);
      const summary = '✦ 骨骼工坊全部永久天赋支持无冷却连续直升满阶，无任何建造读条或升级等待时长。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const heroChipOfflineEl = event.target.closest('[data-hero-chip-offline]');
    if (heroChipOfflineEl) {
      const step = Number(heroChipOfflineEl.dataset.offlineStep || '0') % 2;
      heroChipOfflineEl.dataset.offlineStep = String((step + 1) % 2);
      heroChipOfflineEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCoronagraphDomePinCanticle(3);
      const summary = '✦ 已唤醒的星际伙伴名录完整保存在本地浏览器存档中，断网离线单机状态亦可随时切换出战。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const checkoutNofeePillEl = event.target.closest('[data-checkout-nofee-pill]');
    if (checkoutNofeePillEl) {
      const step = Number(checkoutNofeePillEl.dataset.checkoutNofeePill || '0') % 2;
      checkoutNofeePillEl.dataset.checkoutNofeePill = String((step + 1) % 2);
      checkoutNofeePillEl.setAttribute('aria-pressed', String(step === 0));
      const canticle = getCoronagraphDomePinCanticle(5);
      const summary = '✦ 微信扫码收银台严格按照页面公示人民币标价一分不差结算，绝无任何隐藏手续费或服务加价。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const bundlesPermPillEl = event.target.closest('[data-bundles-perm-pill]');
    if (bundlesPermPillEl) {
      const step = Number(bundlesPermPillEl.dataset.bundlesPermPill || '0') % 2;
      bundlesPermPillEl.dataset.bundlesPermPill = String((step + 1) % 2);
      bundlesPermPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getActinometerArchwayClaspHymn(0);
      const summary = '✦ 每一档尚未使用的礼包或直充首充双倍资格均长期保留在账户内，绝不因版本更迭或跨月而失效。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const heroPermPillEl = event.target.closest('[data-hero-perm-pill]');
    if (heroPermPillEl) {
      const step = Number(heroPermPillEl.dataset.heroPermPill || '0') % 2;
      heroPermPillEl.dataset.heroPermPill = String((step + 1) % 2);
      heroPermPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getActinometerArchwayClaspHymn(2);
      const summary = '✦ 使用骨片唤醒的星际伙伴一次解锁即终身驻留出战名录，随时自由切换参战而无任何续租或维护消耗。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const stardustDirectPillEl = event.target.closest('[data-stardust-direct-pill]');
    if (stardustDirectPillEl) {
      const step = Number(stardustDirectPillEl.dataset.stardustDirectPill || '0') % 2;
      stardustDirectPillEl.dataset.stardustDirectPill = String((step + 1) % 2);
      stardustDirectPillEl.setAttribute('aria-pressed', String(step === 0));
      const hymn = getActinometerArchwayClaspHymn(4);
      const summary = '✦ 星砂直充全档位原额加首充赠额秒入双端共享星砂袋，可直接兑换梦境奇物与生存战术道具。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const commerceCardCrosstabEl = event.target.closest('[data-commerce-card-crosstab]');
    if (commerceCardCrosstabEl) {
      const step = Number(commerceCardCrosstabEl.dataset.crosstabStep || '0') % 2;
      commerceCardCrosstabEl.dataset.crosstabStep = String((step + 1) % 2);
      commerceCardCrosstabEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getBolometerPavilionStudVerse(1);
      const summary = '✦ 任一端购买的礼包双币与奇物均直接写入双游共享仓库，无需手动划转即可在两款作品内同步调用。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const dailyOfflinePillEl = event.target.closest('[data-daily-offline-pill]');
    if (dailyOfflinePillEl) {
      const step = Number(dailyOfflinePillEl.dataset.dailyOfflinePill || '0') % 2;
      dailyOfflinePillEl.dataset.dailyOfflinePill = String((step + 1) % 2);
      dailyOfflinePillEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getBolometerPavilionStudVerse(3);
      const summary = '✦ 每日免费星海签到完全基于本机日期日历运行，即使在无网络离线旅途中亦可正常签收当日双币补给。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const vipNodecayPillEl = event.target.closest('[data-vip-nodecay-pill]');
    if (vipNodecayPillEl) {
      const step = Number(vipNodecayPillEl.dataset.vipNodecayPill || '0') % 2;
      vipNodecayPillEl.dataset.vipNodecayPill = String((step + 1) % 2);
      vipNodecayPillEl.setAttribute('aria-pressed', String(step === 0));
      const verse = getBolometerPavilionStudVerse(5);
      const summary = '✦ 已解锁的摘星贵宾等阶与专属典藏勋衔终身保留，绝无月度活跃考核、积分过期或跨季降阶。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const starpassDailyPermEl = event.target.closest('[data-starpass-daily-perm]');
    if (starpassDailyPermEl) {
      const step = Number(starpassDailyPermEl.dataset.starpassDailyPerm || '0') % 2;
      starpassDailyPermEl.dataset.starpassDailyPerm = String((step + 1) % 2);
      starpassDailyPermEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPyrheliometerRotundaClaspOde(0);
      const summary = '✦ 星旅月卡每日领取的骨片与星砂一旦入袋即永久写入本地钱包，月卡期满后亦绝不回收或衰减。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const starpassCrosstabPillEl = event.target.closest('[data-starpass-crosstab-pill]');
    if (starpassCrosstabPillEl) {
      const step = Number(starpassCrosstabPillEl.dataset.starpassCrosstabPill || '0') % 2;
      starpassCrosstabPillEl.dataset.starpassCrosstabPill = String((step + 1) % 2);
      starpassCrosstabPillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPyrheliometerRotundaClaspOde(2);
      const summary = '✦ 同时打开《掀起你的头盖骨》与《快乐biubiubiu》双页签时，月卡余期与今日津贴领取状态通过跨页签广播实时同步。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const workshopNofeePillEl = event.target.closest('[data-workshop-nofee-pill]');
    if (workshopNofeePillEl) {
      const step = Number(workshopNofeePillEl.dataset.workshopNofeePill || '0') % 2;
      workshopNofeePillEl.dataset.workshopNofeePill = String((step + 1) % 2);
      workshopNofeePillEl.setAttribute('aria-pressed', String(step === 0));
      const ode = getPyrheliometerRotundaClaspOde(4);
      const summary = '✦ 骨骼工坊所有永久天赋强化均为 100% 确定性直达升级，绝无随机概率失败或额外材料损耗。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const bonesDirectPillEl = event.target.closest('[data-bones-direct-pill]');
    if (bonesDirectPillEl) {
      const step = Number(bonesDirectPillEl.dataset.bonesDirectPill || '0') % 2;
      bonesDirectPillEl.dataset.bonesDirectPill = String((step + 1) % 2);
      bonesDirectPillEl.setAttribute('aria-pressed', String(step === 0));
      const song = getZenithSectorTowerDropSong(1);
      const summary = '✦ 骨片直充全档位按面板所示数额与首充加赠足额直入工坊账户，零兑换折损、零手续费。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const dreamNocdPillEl = event.target.closest('[data-dream-nocd-pill]');
    if (dreamNocdPillEl) {
      const step = Number(dreamNocdPillEl.dataset.dreamNocdPill || '0') % 2;
      dreamNocdPillEl.dataset.dreamNocdPill = String((step + 1) % 2);
      dreamNocdPillEl.setAttribute('aria-pressed', String(step === 0));
      const song = getZenithSectorTowerDropSong(3);
      const summary = '✦ 已存入随身邮包的解谜奇物在主线六章与十幕节日关之间自由跨章继承，通关或重开绝不清零。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const ordersIdempPillEl = event.target.closest('[data-orders-idemp-pill]');
    if (ordersIdempPillEl) {
      const step = Number(ordersIdempPillEl.dataset.ordersIdempPill || '0') % 2;
      ordersIdempPillEl.dataset.ordersIdempPill = String((step + 1) % 2);
      ordersIdempPillEl.setAttribute('aria-pressed', String(step === 0));
      const song = getZenithSectorTowerDropSong(5);
      const summary = '✦ 订单列表支持随时手动刷新与重开续查，底层单号幂等锁确保已发权益绝不重扣、绝不漏发。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const tacticalItemNocdEl = event.target.closest('[data-tactical-item-nocd]');
    if (tacticalItemNocdEl) {
      const step = Number(tacticalItemNocdEl.dataset.nocdStep || '0') % 2;
      tacticalItemNocdEl.dataset.nocdStep = String((step + 1) % 2);
      const chant = getHeliostatBelfryClaspChant(0);
      const summary = '✦ 战术道具支持骨片或星砂零冷却连续补仓，兑换后即刻写入作战腰带随买随用。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const dreamItemInstantEl = event.target.closest('[data-dream-item-instant]');
    if (dreamItemInstantEl) {
      const step = Number(dreamItemInstantEl.dataset.instantStep || '0') % 2;
      dreamItemInstantEl.dataset.instantStep = String((step + 1) % 2);
      const chant = getHeliostatBelfryClaspChant(2);
      const summary = '✦ 梦境奇物在关卡中途亦可随时打开商城兑换，入袋当场即可在当前章节直接施放。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const checkoutPermPillEl = event.target.closest('[data-checkout-perm-pill]');
    if (checkoutPermPillEl) {
      const step = Number(checkoutPermPillEl.dataset.checkoutPermPill || '0') % 2;
      checkoutPermPillEl.dataset.checkoutPermPill = String((step + 1) % 2);
      const chant = getHeliostatBelfryClaspChant(4);
      const summary = '✦ 微信扫码核销发放的骨片、星砂、奇物与贵宾累充进度均永久保留，绝无赛季清零或过期作废。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const starpassNorenewPillEl = event.target.closest('[data-starpass-norenew-pill]');
    if (starpassNorenewPillEl) {
      const step = Number(starpassNorenewPillEl.dataset.starpassNorenewPill || '0') % 2;
      starpassNorenewPillEl.dataset.starpassNorenewPill = String((step + 1) % 2);
      const ode = getSiderostatPavilionRosetteOde(1);
      const summary = '✦ 九喵星旅月卡采用纯手动单次扫码购买机制，绝不绑定免密代扣或到期自动续费，消费完全自主可控。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const starpassImmPermEl = event.target.closest('[data-starpass-imm-perm]');
    if (starpassImmPermEl) {
      const step = Number(starpassImmPermEl.dataset.starpassImmPerm || '0') % 2;
      starpassImmPermEl.dataset.starpassImmPerm = String((step + 1) % 2);
      const ode = getSiderostatPavilionRosetteOde(3);
      const summary = '✦ 开通或续期月卡当场立得的骨片、星砂与奇物即使在 30 日月卡期满后依然永久保留在双端账户中。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const skillCardNolvlossEl = event.target.closest('[data-skill-card-nolvloss]');
    if (skillCardNolvlossEl) {
      const step = Number(skillCardNolvlossEl.dataset.nolvlossStep || '0') % 2;
      skillCardNolvlossEl.dataset.nolvlossStep = String((step + 1) % 2);
      const ode = getSiderostatPavilionRosetteOde(5);
      const summary = '✦ 骨骼工坊已点亮的每一级永久天赋在任何模式战败或中途退出时均零掉级、零耐久损耗。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const commerceCardNofeeEl = event.target.closest('[data-commerce-card-nofee]');
    if (commerceCardNofeeEl) {
      const step = Number(commerceCardNofeeEl.dataset.nofeeStep || '0') % 2;
      commerceCardNofeeEl.dataset.nofeeStep = String((step + 1) % 2);
      const psalm = getCoelostatRotundaDropPsalm(0);
      const summary = '✦ 商城全品类礼包、月卡与直充补给均按标价原额结算，绝无任何附加通道费或服务费。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const dailyKeepPillEl = event.target.closest('[data-daily-keep-pill]');
    if (dailyKeepPillEl) {
      const step = Number(dailyKeepPillEl.dataset.dailyKeepPill || '0') % 2;
      dailyKeepPillEl.dataset.dailyKeepPill = String((step + 1) % 2);
      const psalm = getCoelostatRotundaDropPsalm(2);
      const summary = '✦ 即使中途偶有漏签也绝不扣回任何已领骨片、星砂与奇物，随时上线均可继续累积签到奖励。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const vipSharedPillEl = event.target.closest('[data-vip-shared-pill]');
    if (vipSharedPillEl) {
      const step = Number(vipSharedPillEl.dataset.vipSharedPill || '0') % 2;
      vipSharedPillEl.dataset.vipSharedPill = String((step + 1) % 2);
      const psalm = getCoelostatRotundaDropPsalm(4);
      const summary = '✦ 在《快乐biubiubiu》与《掀起你的头盖骨》任意一端发起并核销的订单金额自动合并计入同一贵宾进度。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const checkoutHeadDirectEl = event.target.closest('[data-checkout-head-direct]');
    if (checkoutHeadDirectEl) {
      const step = Number(checkoutHeadDirectEl.dataset.checkoutHeadDirect || '0') % 2;
      checkoutHeadDirectEl.dataset.checkoutHeadDirect = String((step + 1) % 2);
      const sonnet = getCollimatorBelvedereAgraffeSonnet(1);
      const summary = '✦ 收银台直连九喵官方微信支付商户号，无任何第三方代充中转，资金与权益核销链路纯净透明。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const checkoutExactPillEl = event.target.closest('[data-checkout-exact-pill]');
    if (checkoutExactPillEl) {
      const step = Number(checkoutExactPillEl.dataset.checkoutExactPill || '0') % 2;
      checkoutExactPillEl.dataset.checkoutExactPill = String((step + 1) % 2);
      const sonnet = getCollimatorBelvedereAgraffeSonnet(3);
      const summary = '✦ 下单前客户端与服务端双向校验商品标价，微信扫码扣款金额与界面展示人民币金额严格一致。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const checkoutCrosstabPillEl = event.target.closest('[data-checkout-crosstab-pill]');
    if (checkoutCrosstabPillEl) {
      const step = Number(checkoutCrosstabPillEl.dataset.checkoutCrosstabPill || '0') % 2;
      checkoutCrosstabPillEl.dataset.checkoutCrosstabPill = String((step + 1) % 2);
      const sonnet = getCollimatorBelvedereAgraffeSonnet(5);
      const summary = '✦ 订单核销到账瞬间通过支付投影广播至同浏览器已打开的双游戏标签页，余额立即可见可用。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const starpassOfflinePillEl = event.target.closest('[data-starpass-offline-pill]');
    if (starpassOfflinePillEl) {
      const step = Number(starpassOfflinePillEl.dataset.starpassOfflinePill || '0') % 2;
      starpassOfflinePillEl.dataset.starpassOfflinePill = String((step + 1) % 2);
      const ballad = getGoniometerArchwayCrestBallad(0);
      const summary = '✦ 月卡生效期内的皇冠九喵星宠与每日津贴签收状态均保存在本地，离线打开双游同样全程伴飞。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const tacticalItemHotkeyEl = event.target.closest('[data-tactical-item-hotkey]');
    if (tacticalItemHotkeyEl) {
      const step = Number(tacticalItemHotkeyEl.dataset.hotkeyStep || '0') % 2;
      tacticalItemHotkeyEl.dataset.hotkeyStep = String((step + 1) % 2);
      const ballad = getGoniometerArchwayCrestBallad(2);
      const summary = '✦ 战斗中按下对应数字或功能快捷键即可零读条瞬发战术道具，不打断走位与武器连击节奏。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const dreamItemPouchEl = event.target.closest('[data-dream-item-pouch]');
    if (dreamItemPouchEl) {
      const step = Number(dreamItemPouchEl.dataset.pouchStep || '0') % 2;
      dreamItemPouchEl.dataset.pouchStep = String((step + 1) % 2);
      const ballad = getGoniometerArchwayCrestBallad(4);
      const summary = '✦ 主线解谜奇物支持在随身邮包内多件叠加储备，无背包格数上限，从容应对高难机关与隐藏收集。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const commerceOfflinePillEl = event.target.closest('[data-commerce-offline-pill]');
    if (commerceOfflinePillEl) {
      const step = Number(commerceOfflinePillEl.dataset.commerceOfflinePill || '0') % 2;
      commerceOfflinePillEl.dataset.commerceOfflinePill = String((step + 1) % 2);
      const canticle = getParallacticonDomePinCanticle(0);
      const summary = '✦ 所有已核销入账的骨片、星砂、天赋与伙伴均写入本地持久化存档，断网离线状态亦可照常畅玩。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const commerceWalletPersistEl = event.target.closest('[data-commerce-wallet-persist]');
    if (commerceWalletPersistEl) {
      const step = Number(commerceWalletPersistEl.dataset.commerceWalletPersist || '0') % 2;
      commerceWalletPersistEl.dataset.commerceWalletPersist = String((step + 1) % 2);
      const canticle = getParallacticonDomePinCanticle(3);
      const summary = '✦ 每次冷启动页面时自动通过原子锁离线校对已付订单投影，确保任何已收讫权益分毫不漏。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopInstantPillEl = event.target.closest('[data-workshop-instant-pill]');
    if (workshopInstantPillEl) {
      const step = Number(workshopInstantPillEl.dataset.workshopInstantPill || '0') % 2;
      workshopInstantPillEl.dataset.workshopInstantPill = String((step + 1) % 2);
      const canticle = getParallacticonDomePinCanticle(5);
      const summary = '✦ 在骨骼工坊完成的每一次技能升级均当场落盘并同步刷新双端战力面板，无需重开游戏。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersLocalPillEl = event.target.closest('[data-orders-local-pill]');
    if (ordersLocalPillEl) {
      const step = Number(ordersLocalPillEl.dataset.ordersLocalPill || '0') % 2;
      ordersLocalPillEl.dataset.ordersLocalPill = String((step + 1) % 2);
      const verse = getHorologiumRotundaPinVerse(1);
      const summary = '✦ 微信支付订单号与领奖凭证仅加密保存在当前浏览器本地存储，无需注册账号、零隐私外泄。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const orderSideKeepEl = event.target.closest('[data-order-side-keep]');
    if (orderSideKeepEl) {
      const step = Number(orderSideKeepEl.dataset.keepStep || '0') % 2;
      orderSideKeepEl.dataset.keepStep = String((step + 1) % 2);
      const verse = getHorologiumRotundaPinVerse(3);
      const summary = '✦ 每笔已核销订单的商品明细、单号与发放状态均常驻保留在订单页，方便随时核对查阅。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const ordersLegacySafeEl = event.target.closest('[data-orders-legacy-safe]');
    if (ordersLegacySafeEl) {
      const step = Number(ordersLegacySafeEl.dataset.ordersLegacySafe || '0') % 2;
      ordersLegacySafeEl.dataset.ordersLegacySafe = String((step + 1) % 2);
      const verse = getHorologiumRotundaPinVerse(5);
      const summary = '✦ 历史归档记录仅供本地溯源备查，此前已入账的骨片、星砂与永久强化均完整保留不受影响。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const dailySharedPillEl = event.target.closest('[data-daily-shared-pill]');
    if (dailySharedPillEl) {
      const step = Number(dailySharedPillEl.dataset.dailySharedPill || '0') % 2;
      dailySharedPillEl.dataset.dailySharedPill = String((step + 1) % 2);
      const hymn = getScaphePavilionBuckleHymn(0);
      const summary = '✦ 每日签到领取的骨片与星砂即时同步写入双端共享钱包，当场即可升级工坊或兑换奇物。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const vipTierPermEl = event.target.closest('[data-vip-tier-perm]');
    if (vipTierPermEl) {
      const step = Number(vipTierPermEl.dataset.permStep || '0') % 2;
      vipTierPermEl.dataset.permStep = String((step + 1) % 2);
      const hymn = getScaphePavilionBuckleHymn(2);
      const summary = '✦ 已达标解锁的各阶贵宾里程碑礼遇永久保留待领资格，无论何时上线均可随时一键签收。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const starpassVipPillEl = event.target.closest('[data-starpass-vip-pill]');
    if (starpassVipPillEl) {
      const step = Number(starpassVipPillEl.dataset.starpassVipPill || '0') % 2;
      starpassVipPillEl.dataset.starpassVipPill = String((step + 1) % 2);
      const hymn = getScaphePavilionBuckleHymn(4);
      const summary = '✦ 每次开通或续期九喵星旅 30 日月卡的实付核销金额，同样全额计入永久贵宾累充里程碑。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const skillCardTrialEl = event.target.closest('[data-skill-card-trial]');
    if (skillCardTrialEl) {
      const step = Number(skillCardTrialEl.dataset.trialStep || '0') % 2;
      skillCardTrialEl.dataset.trialStep = String((step + 1) % 2);
      const ode = getClinometerBelfryBarretteOde(1);
      const summary = '✦ 骨骼工坊永久强化在冒险、无尽与每日试炼三大模式中同步常驻生效，随时助你冲击高分。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const heroRosterPillEl = event.target.closest('[data-hero-roster-pill]');
    if (heroRosterPillEl) {
      const step = Number(heroRosterPillEl.dataset.heroRosterPill || '0') % 2;
      heroRosterPillEl.dataset.heroRosterPill = String((step + 1) % 2);
      const ode = getClinometerBelfryBarretteOde(3);
      const summary = '✦ 所有已唤醒的星际伙伴可在每局开战前无限次免费自由切换，绝无额外骨片或体力损耗。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const heroChipMetaEl = event.target.closest('[data-hero-chip-meta]');
    if (heroChipMetaEl) {
      const step = Number(heroChipMetaEl.dataset.metaStep || '0') % 2;
      heroChipMetaEl.dataset.metaStep = String((step + 1) % 2);
      const ode = getClinometerBelfryBarretteOde(5);
      const summary = '✦ 唤醒任意新伙伴后立即全额继承当前骨骼工坊的全部等级加成，无需从零重复培养。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const stardustCarryPillEl = event.target.closest('[data-stardust-carry-pill]');
    if (stardustCarryPillEl) {
      const step = Number(stardustCarryPillEl.dataset.stardustCarryPill || '0') % 2;
      stardustCarryPillEl.dataset.stardustCarryPill = String((step + 1) % 2);
      const song = getSelenometerPavilionStudSong(0);
      const summary = '✦ 星砂余额永久保存在双端共享存档中，跨章节、跨节日活动与跨赛季均零过期零折损。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const tacticalDualPillEl = event.target.closest('[data-tactical-dual-pill]');
    if (tacticalDualPillEl) {
      const step = Number(tacticalDualPillEl.dataset.tacticalDualPill || '0') % 2;
      tacticalDualPillEl.dataset.tacticalDualPill = String((step + 1) % 2);
      const song = getSelenometerPavilionStudSong(3);
      const summary = '✦ 每款战术道具均支持单用骨片或单用星砂独立兑换，无需同时扣减两种货币。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const dreamFestivalPillEl = event.target.closest('[data-dream-festival-pill]');
    if (dreamFestivalPillEl) {
      const step = Number(dreamFestivalPillEl.dataset.dreamFestivalPill || '0') % 2;
      dreamFestivalPillEl.dataset.dreamFestivalPill = String((step + 1) % 2);
      const song = getSelenometerPavilionStudSong(5);
      const summary = '✦ 随身邮包内的主线解谜奇物在六章主线与十幕四季佳节关卡中全程互通，随时助你从容破关。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const commerceCardPermEl = event.target.closest('[data-commerce-card-perm]');
    if (commerceCardPermEl) {
      const step = Number(commerceCardPermEl.dataset.permStep || '0') % 2;
      commerceCardPermEl.dataset.permStep = String((step + 1) % 2);
      const chant = getUranometerRotundaPinChant(0);
      const summary = '✦ 所购骨片、星砂与奇物入账后均为永久双端资产，无有效期限制、跨赛季永不清空。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const bundlesFlexPillEl = event.target.closest('[data-bundles-flex-pill]');
    if (bundlesFlexPillEl) {
      const step = Number(bundlesFlexPillEl.dataset.bundlesFlexPill || '0') % 2;
      bundlesFlexPillEl.dataset.bundlesFlexPill = String((step + 1) % 2);
      const chant = getUranometerRotundaPinChant(2);
      const summary = '✦ 每档精选礼包的首充双倍资格彼此独立核算，选购任意一档不影响其余档位首充加赠。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const bonesCarryPillEl = event.target.closest('[data-bones-carry-pill]');
    if (bonesCarryPillEl) {
      const step = Number(bonesCarryPillEl.dataset.bonesCarryPill || '0') % 2;
      bonesCarryPillEl.dataset.bonesCarryPill = String((step + 1) % 2);
      const chant = getUranometerRotundaPinChant(4);
      const summary = '✦ 未消耗完的骨片余额全程保留在双端共享钱包中，随时可在任意局前继续升级骨骼工坊。';
      flashStatus(step === 1 ? summary : (chant || summary));
      return;
    }
    const orderRowVipEl = event.target.closest('[data-order-row-vip]');
    if (orderRowVipEl) {
      const step = Number(orderRowVipEl.dataset.vipStep || '0') % 2;
      orderRowVipEl.dataset.vipStep = String((step + 1) % 2);
      const lyric = getAstrometerPavilionClaspLyric(1);
      const summary = '✦ 微信订单一旦核销成功，实付金额自动计入永久贵宾累充进度，解锁各阶专属回馈。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const checkoutQrSafePillEl = event.target.closest('[data-checkout-qr-safe-pill]');
    if (checkoutQrSafePillEl) {
      const step = Number(checkoutQrSafePillEl.dataset.checkoutQrSafePill || '0') % 2;
      checkoutQrSafePillEl.dataset.checkoutQrSafePill = String((step + 1) % 2);
      const lyric = getAstrometerPavilionClaspLyric(3);
      const summary = '✦ 扫码完成付款前随时关闭收银台均不会产生任何扣款，可放心返回商城重新挑选。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const checkoutIdempotentPillEl = event.target.closest('[data-checkout-idempotent-pill]');
    if (checkoutIdempotentPillEl) {
      const step = Number(checkoutIdempotentPillEl.dataset.checkoutIdempotentPill || '0') % 2;
      checkoutIdempotentPillEl.dataset.checkoutIdempotentPill = String((step + 1) % 2);
      const lyric = getAstrometerPavilionClaspLyric(5);
      const summary = '✦ 多次点击查询支付状态具备幂等防重保护，绝不会重复扣款或重复发放同一笔订单道具。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const dailyCyclePillEl = event.target.closest('[data-daily-cycle-pill]');
    if (dailyCyclePillEl) {
      const step = Number(dailyCyclePillEl.dataset.dailyCyclePill || '0') % 2;
      dailyCyclePillEl.dataset.dailyCyclePill = String((step + 1) % 2);
      const psalm = getAnalemmaArchwayDropPsalm(0);
      const summary = '✦ 领满第 7 日里程碑大奖后，次日零点自动开启新一轮 7 日免费星海补给循环。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const vipMultiPillEl = event.target.closest('[data-vip-multi-pill]');
    if (vipMultiPillEl) {
      const step = Number(vipMultiPillEl.dataset.vipMultiPill || '0') % 2;
      vipMultiPillEl.dataset.vipMultiPill = String((step + 1) % 2);
      const psalm = getAnalemmaArchwayDropPsalm(3);
      const summary = '✦ 单笔大额礼包若同时跨越多个摘星累充档位，所有已达标档位奖励均可依次全部领取。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const starpassExtendPillEl = event.target.closest('[data-starpass-extend-pill]');
    if (starpassExtendPillEl) {
      const step = Number(starpassExtendPillEl.dataset.starpassExtendPill || '0') % 2;
      starpassExtendPillEl.dataset.starpassExtendPill = String((step + 1) % 2);
      const psalm = getAnalemmaArchwayDropPsalm(5);
      const summary = '✦ 月卡尚未到期时提前续期，新增 30 天将在原有截止日期上完整顺延，不损失任何一天津贴。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const skillCardPersistEl = event.target.closest('[data-skill-card-persist]');
    if (skillCardPersistEl) {
      const step = Number(skillCardPersistEl.dataset.syncStep || '0') % 2;
      skillCardPersistEl.dataset.syncStep = String((step + 1) % 2);
      const ballad = getCosmolabeBelvedereMedallionBallad(1);
      const summary = '✦ 骨骼工坊等级实时落盘至本地存档，离线游玩或重新打开浏览器均永久保留满阶进度。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const tacticalItemPersistEl = event.target.closest('[data-tactical-item-persist]');
    if (tacticalItemPersistEl) {
      const step = Number(tacticalItemPersistEl.dataset.syncStep || '0') % 2;
      tacticalItemPersistEl.dataset.syncStep = String((step + 1) % 2);
      const ballad = getCosmolabeBelvedereMedallionBallad(3);
      const summary = '✦ 局内未施放的星海战术道具不会清零，结算出局后自动全数顺延至下一局继续使用。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const dreamItemPersistEl = event.target.closest('[data-dream-item-persist]');
    if (dreamItemPersistEl) {
      const step = Number(dreamItemPersistEl.dataset.syncStep || '0') % 2;
      dreamItemPersistEl.dataset.syncStep = String((step + 1) % 2);
      const ballad = getCosmolabeBelvedereMedallionBallad(5);
      const summary = '✦ 随身邮包中的解谜奇物在首次通关与任意章节、节日庆典重玩时均可自由开启助阵。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const commerceWalletLockEl = event.target.closest('[data-commerce-wallet-lock]');
    if (commerceWalletLockEl) {
      const step = Number(commerceWalletLockEl.dataset.commerceWalletLock || '0') % 2;
      commerceWalletLockEl.dataset.commerceWalletLock = String((step + 1) % 2);
      const hymn = getTellurionArchHairpinHymn(0);
      const summary = '✦ 商城签到、兑换与核销入账均启用跨标签页原子锁，同时开启双游页面也不会互相覆盖余额。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const tacticalTrialPillEl = event.target.closest('[data-tactical-trial-pill]');
    if (tacticalTrialPillEl) {
      const step = Number(tacticalTrialPillEl.dataset.tacticalTrialPill || '0') % 2;
      tacticalTrialPillEl.dataset.tacticalTrialPill = String((step + 1) % 2);
      const hymn = getTellurionArchHairpinHymn(3);
      const summary = '✦ 战术道具专供冒险与无尽模式畅爽破局，每日试炼榜单全程禁用付费道具以确保竞技公平。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const dreamSafePillEl = event.target.closest('[data-dream-safe-pill]');
    if (dreamSafePillEl) {
      const step = Number(dreamSafePillEl.dataset.dreamSafePill || '0') % 2;
      dreamSafePillEl.dataset.dreamSafePill = String((step + 1) % 2);
      const hymn = getTellurionArchHairpinHymn(5);
      const summary = '✦ 若当前关卡状态无需消耗该解谜奇物，点击使用不会扣除任何库存，始终安全保留在随身邮包。';
      flashStatus(step === 1 ? summary : (hymn || summary));
      return;
    }
    const commerceJubileePillEl = event.target.closest('[data-commerce-jubilee-pill]');
    if (commerceJubileePillEl) {
      const step = Number(commerceJubileePillEl.dataset.commerceJubileePill || '0') % 2;
      commerceJubileePillEl.dataset.commerceJubileePill = String((step + 1) % 2);
      const canticle = getEquatoriumDomeRosetteCanticle(5);
      const summary = '✦ 无需繁琐注册，同一浏览器下的双游进度、钱包余额与已核销订单自动同源守护。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const workshopSmartPillEl = event.target.closest('[data-workshop-smart-pill]');
    if (workshopSmartPillEl) {
      const step = Number(workshopSmartPillEl.dataset.workshopSmartPill || '0') % 2;
      workshopSmartPillEl.dataset.workshopSmartPill = String((step + 1) % 2);
      const canticle = getEquatoriumDomeRosetteCanticle(4);
      const summary = '✦ 一键智能强化会自动筛选当前尚未满级且所需骨片最少的永久技能优先升级。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const ordersRecoveryPillEl = event.target.closest('[data-orders-recovery-pill]');
    if (ordersRecoveryPillEl) {
      const step = Number(ordersRecoveryPillEl.dataset.ordersRecoveryPill || '0') % 2;
      ordersRecoveryPillEl.dataset.ordersRecoveryPill = String((step + 1) % 2);
      const canticle = getEquatoriumDomeRosetteCanticle(1);
      const summary = '✦ 即使扫码途中意外关闭标签页，重新打开商城也会按本机请求标识自动续查并补发到账权益。';
      flashStatus(step === 1 ? summary : (canticle || summary));
      return;
    }
    const commerceCardVipEl = event.target.closest('[data-commerce-card-vip]');
    if (commerceCardVipEl) {
      const step = Number(commerceCardVipEl.dataset.syncStep || '0') % 2;
      commerceCardVipEl.dataset.syncStep = String((step + 1) % 2);
      const ode = getVolvelleRotundaPendantOde(0);
      const summary = '✦ 本商品微信实付核销后，订单金额将自动1:1累计至摘星典藏里程碑进度。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const bundlesVipPillEl = event.target.closest('[data-bundles-vip-pill]');
    if (bundlesVipPillEl) {
      const step = Number(bundlesVipPillEl.dataset.bundlesVipPill || '0') % 2;
      bundlesVipPillEl.dataset.bundlesVipPill = String((step + 1) % 2);
      const ode = getVolvelleRotundaPendantOde(3);
      const summary = '✦ 精选组合礼包一次性配齐生存骨片、解谜星砂与实用道具，双端开局更从容。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const checkoutVipPillEl = event.target.closest('[data-checkout-vip-pill]');
    if (checkoutVipPillEl) {
      const step = Number(checkoutVipPillEl.dataset.checkoutVipPill || '0') % 2;
      checkoutVipPillEl.dataset.checkoutVipPill = String((step + 1) % 2);
      const ode = getVolvelleRotundaPendantOde(5);
      const summary = '✦ 扫码完成核销的同一时刻，商品权益与贵宾累充进度将一并写入当前浏览器存档。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const bonesInstantPillEl = event.target.closest('[data-bones-instant-pill]');
    if (bonesInstantPillEl) {
      const step = Number(bonesInstantPillEl.dataset.bonesInstantPill || '0') % 2;
      bonesInstantPillEl.dataset.bonesInstantPill = String((step + 1) % 2);
      const song = getDioptraPavilionAgraffeSong(1);
      const summary = '✦ 骨片直充完成微信实付核销后秒速入账，可立即用于骨骼工坊强化与伙伴唤醒。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const heroChipWeaponEl = event.target.closest('[data-hero-chip-weapon]');
    if (heroChipWeaponEl) {
      const step = Number(heroChipWeaponEl.dataset.syncStep || '0') % 2;
      heroChipWeaponEl.dataset.syncStep = String((step + 1) % 2);
      const song = getDioptraPavilionAgraffeSong(3);
      const summary = '✦ 每位唤醒伙伴开局即携专属觉醒武技与成长词条，冒险与无尽双模式均可自由切换。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const stardustInstantPillEl = event.target.closest('[data-stardust-instant-pill]');
    if (stardustInstantPillEl) {
      const step = Number(stardustInstantPillEl.dataset.stardustInstantPill || '0') % 2;
      stardustInstantPillEl.dataset.stardustInstantPill = String((step + 1) % 2);
      const song = getDioptraPavilionAgraffeSong(5);
      const summary = '✦ 星砂直充核销后即刻汇入双端随身邮包，随时可兑换解谜奇物与星海战术道具。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const dailyFreePillEl = event.target.closest('[data-daily-free-pill]');
    if (dailyFreePillEl) {
      const step = Number(dailyFreePillEl.dataset.dailyFreePill || '0') % 2;
      dailyFreePillEl.dataset.dailyFreePill = String((step + 1) % 2);
      const verse = getTorquetumBridgeTasselVerse(0);
      const summary = '✦ 每日免费星海签到无需任何前置消费，双端任意一侧领取即可同步入账。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const vipVerifyPillEl = event.target.closest('[data-vip-verify-pill]');
    if (vipVerifyPillEl) {
      const step = Number(vipVerifyPillEl.dataset.vipVerifyPill || '0') % 2;
      vipVerifyPillEl.dataset.vipVerifyPill = String((step + 1) % 2);
      const verse = getTorquetumBridgeTasselVerse(2);
      const summary = '✦ 任意礼包、月卡或储值订单完成实付核销后，金额自动计入摘星典藏累充进度。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const starpassSharedPillEl = event.target.closest('[data-starpass-shared-pill]');
    if (starpassSharedPillEl) {
      const step = Number(starpassSharedPillEl.dataset.starpassSharedPill || '0') % 2;
      starpassSharedPillEl.dataset.starpassSharedPill = String((step + 1) % 2);
      const verse = getTorquetumBridgeTasselVerse(5);
      const summary = '✦ 九喵星旅月卡一次开通，《快乐biubiubiu》与《掀起你的头盖骨》双游同时解锁伴飞与津贴。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const dreamItemModeEl = event.target.closest('[data-dream-item-mode]');
    if (dreamItemModeEl) {
      const step = Number(dreamItemModeEl.dataset.syncStep || '0') % 2;
      dreamItemModeEl.dataset.syncStep = String((step + 1) % 2);
      const sonnet = getTriquetrumPavilionClaspSonnet(5);
      const summary = '✦ 解谜奇物不仅支持六大主线章节，在十大节日庆典舞台中同样可随时施放。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const checkoutActionsNoteEl = event.target.closest('[data-checkout-actions-note]');
    if (checkoutActionsNoteEl) {
      const step = Number(checkoutActionsNoteEl.dataset.checkoutActionsNote || '0') % 2;
      checkoutActionsNoteEl.dataset.checkoutActionsNote = String((step + 1) % 2);
      const rhyme = getNocturnalArchRosetteRhyme(4);
      const summary = '✦ 若暂时返回商城，未完成订单仍会自动保留在「订单」分类中，随时可恢复扫码或查询到账。';
      flashStatus(step === 1 ? summary : (rhyme || summary));
      return;
    }
    const starpassBuyNoteEl = event.target.closest('[data-starpass-buy-note]');
    if (starpassBuyNoteEl) {
      const step = Number(starpassBuyNoteEl.dataset.starpassBuyNote || '0') % 2;
      starpassBuyNoteEl.dataset.starpassBuyNote = String((step + 1) % 2);
      const chanty = getAlidadeBelvedereSpurChanty(5);
      const summary = '✦ 开通或续期月卡的实付核销金额将全额计入贵宾累充进度，助你更快解锁里程碑奖励。';
      flashStatus(step === 1 ? summary : (chanty || summary));
      return;
    }
    const orderSideNoteEl = event.target.closest('[data-order-side-note]');
    if (orderSideNoteEl) {
      const step = Number(orderSideNoteEl.dataset.syncStep || '0') % 2;
      orderSideNoteEl.dataset.syncStep = String((step + 1) % 2);
      const ode = getOctantRotundaStudOde(4);
      const summary = '✦ 订单发放采用本地锁与单号幂等校验，确保权益精准入账一次且不漏发。';
      flashStatus(step === 1 ? summary : (ode || summary));
      return;
    }
    const currencyNoteEl = event.target.closest('[data-checkout-currency-note]');
    if (currencyNoteEl) {
      const step = Number(currencyNoteEl.dataset.checkoutCurrencyNote || '0') % 2;
      currencyNoteEl.dataset.checkoutCurrencyNote = String((step + 1) % 2);
      const song = getHeliometerPavilionBroochSong(5);
      const summary = '✦ 订单按人民币官方标价直连微信支付结算，全程无任何附加手续费。';
      flashStatus(step === 1 ? summary : (song || summary));
      return;
    }
    const ordersLegacyNoteEl = event.target.closest('[data-orders-legacy-note]');
    if (ordersLegacyNoteEl) {
      const step = Number(ordersLegacyNoteEl.dataset.syncStep || '0') % 2;
      ordersLegacyNoteEl.dataset.syncStep = String((step + 1) % 2);
      const psalm = getEquinoxBelfryClaspPsalm(4);
      const summary = '✦ 旧版收银记录仅供历史本地查阅，新版订单均通过微信支付官方接口实时核验发放。';
      flashStatus(step === 1 ? summary : (psalm || summary));
      return;
    }
    const dreamItemSyncEl = event.target.closest('[data-dream-item-sync]');
    if (dreamItemSyncEl) {
      const step = Number(dreamItemSyncEl.dataset.syncStep || '0') % 2;
      dreamItemSyncEl.dataset.syncStep = String((step + 1) % 2);
      const cantata = getSolsticeDomeCombCantata(5);
      const summary = '✦ 解谜奇物兑换后即刻进入顶部「礼物」随身邮包，可在主线与十大节日关卡随时开启。';
      flashStatus(step === 1 ? summary : (cantata || summary));
      return;
    }
    const orderRowSyncEl = event.target.closest('[data-order-row-sync]');
    if (orderRowSyncEl) {
      const step = Number(orderRowSyncEl.dataset.syncStep || '0') % 2;
      orderRowSyncEl.dataset.syncStep = String((step + 1) % 2);
      const lyric = getQuadrantArchwayBuckleLyric(5);
      const summary = '✦ 该订单已与当前浏览器双端存档绑定，可随时点击查询订单核验最新发放状态。';
      flashStatus(step === 1 ? summary : (lyric || summary));
      return;
    }
    const stardustDoubleNoteEl = event.target.closest('[data-stardust-double-note]');
    if (stardustDoubleNoteEl) {
      const step = Number(stardustDoubleNoteEl.dataset.stardustDoubleNote || '0') % 2;
      stardustDoubleNoteEl.dataset.stardustDoubleNote = String((step + 1) % 2);
      const ballad = getAzimuthPavilionCuffBallad(4);
      const summary = '✦ 星砂直充各档独立首充双倍，可自由兑换《快乐biubiubiu》战术道具与《给明天的一封信》解谜奇物。';
      flashStatus(step === 1 ? summary : (ballad || summary));
      return;
    }
    const dreamPouchNoteEl = event.target.closest('[data-dream-pouch-note]');
    if (dreamPouchNoteEl) {
      const step = Number(dreamPouchNoteEl.dataset.dreamPouchNote || '0') % 2;
      dreamPouchNoteEl.dataset.dreamPouchNote = String((step + 1) % 2);
      const anthem = getEclipticBridgeClaspAnthem(5);
      const summary = '✦ 主线解谜奇物在六大剧情章节与十大节日盛典中均可通过顶部随身邮包取用。';
      flashStatus(step === 1 ? summary : (anthem || summary));
      return;
    }
    const storagePillEl = event.target.closest('[data-checkout-storage-pill]');
    if (storagePillEl) {
      const step = Number(storagePillEl.dataset.checkoutStoragePill || '0') % 2;
      storagePillEl.dataset.checkoutStoragePill = String((step + 1) % 2);
      const sonnet = getEquatorialRotundaBuckleSonnet(5);
      const summary = '✦ 订单核销后权益自动落盘至当前浏览器本地存储，离线重开亦不丢失。';
      flashStatus(step === 1 ? summary : (sonnet || summary));
      return;
    }
    const channelPillEl = event.target.closest('[data-checkout-channel-pill]');
    if (channelPillEl) {
      const step = Number(channelPillEl.dataset.checkoutChannelPill || '0') % 2;
      channelPillEl.dataset.checkoutChannelPill = String((step + 1) % 2);
      const verse = getArmillaryGateClaspVerse(5);
      const summary = '✦ 支付核销后权益通过双端实时通道秒级同步至当前浏览器。';
      flashStatus(step === 1 ? summary : (verse || summary));
      return;
    }
    const securityPillEl = event.target.closest('[data-checkout-security-pill]');
    if (securityPillEl) {
      const step = Number(securityPillEl.dataset.checkoutSecurityPill || '0') % 2;
      securityPillEl.dataset.checkoutSecurityPill = String((step + 1) % 2);
      const ode = getMeridianObservatoryClaspOde(5);
      const summary = '✦ 微信官方直连核销，支付成功后系统自动派发对应双端权益。';
      flashStatus(step === 1 ? summary : (ode || summary));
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
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (event.isComposing || event.keyCode === 229) return;
      const walletPill = event.target.closest?.('[data-wallet-pill],#commerce-title[data-commerce-heading],[data-daily-welfare-badge],[data-vip-welfare-badge],[data-starpass-emblem],[data-starpass-status],[data-starpass-heading],[data-starpass-subtitle],[data-commerce-sec-head],[data-commerce-sec-meta],[data-commerce-card-tag],[data-commerce-card-title],[data-commerce-card-sub],[data-skill-card-name],[data-skill-card-level],[data-skill-card-desc],[data-tactical-item-icon],[data-tactical-item-title],[data-tactical-item-desc],[data-dream-item-title],[data-dream-item-price],[data-dream-item-desc],[data-vip-progress-note],[data-hero-chip-title],[data-hero-chip-desc],[data-daily-entry-title],[data-vip-tier-title],[data-vip-tier-grants],[data-starpass-imm-label],[data-starpass-daily-label],[data-orders-sec-head],[data-orders-empty-note],[data-order-row-title],[data-order-row-status],[data-commerce-card-price],[data-checkout-title],[data-checkout-help-note],[data-checkout-scan-hint],[data-checkout-price-label],[data-checkout-merchant-note],[data-orders-legacy-head],[data-checkout-big-amount],[data-checkout-order-no],[data-orders-legacy-badge],[data-orders-legacy-title],[data-orders-legacy-orderno],[data-tactical-item-badge],[data-dream-item-icon],[data-order-row-orderno],[data-grant-chip-pill],[data-order-row-payer],[data-checkout-qr-fallback],[data-vip-bar-track],[data-skill-card-pips],[data-checkout-qr-img],[data-daily-step-day],[data-bundles-sec-head],[data-bundles-sec-meta],[data-commerce-brand-badge],[data-orders-refresh-hint],[data-checkout-security-pill],[data-daily-streak-pill],[data-starpass-cycle-note],[data-checkout-channel-pill],[data-vip-benefit-note],[data-workshop-sync-note],[data-checkout-storage-pill],[data-hero-roster-note],[data-tactical-sync-note],[data-dream-pouch-note],[data-bundles-double-note],[data-bones-double-note],[data-stardust-double-note],[data-commerce-card-sync],[data-daily-reset-note],[data-order-row-sync],[data-skill-card-sync],[data-tactical-item-sync],[data-dream-item-sync],[data-vip-tier-note],[data-hero-chip-sync],[data-orders-legacy-note],[data-starpass-pet-note],[data-checkout-qr-refresh-note],[data-checkout-currency-note],[data-commerce-wallet-hint],[data-orders-merchant-pill],[data-order-side-note],[data-starpass-imm-note],[data-starpass-daily-note],[data-starpass-buy-note],[data-commerce-card-merchant],[data-checkout-head-badge],[data-checkout-actions-note],[data-skill-card-cap],[data-tactical-item-mode],[data-dream-item-mode],[data-daily-free-pill],[data-vip-verify-pill],[data-starpass-shared-pill],[data-bones-instant-pill],[data-hero-chip-weapon],[data-stardust-instant-pill],[data-commerce-card-vip],[data-bundles-vip-pill],[data-checkout-vip-pill],[data-commerce-jubilee-pill],[data-workshop-smart-pill],[data-orders-recovery-pill],[data-commerce-wallet-lock],[data-tactical-trial-pill],[data-dream-safe-pill],[data-skill-card-persist],[data-tactical-item-persist],[data-dream-item-persist],[data-daily-cycle-pill],[data-vip-multi-pill],[data-starpass-extend-pill],[data-order-row-vip],[data-checkout-qr-safe-pill],[data-checkout-idempotent-pill],[data-commerce-card-perm],[data-bundles-flex-pill],[data-bones-carry-pill],[data-stardust-carry-pill],[data-tactical-dual-pill],[data-dream-festival-pill],[data-skill-card-trial],[data-hero-roster-pill],[data-hero-chip-meta],[data-daily-shared-pill],[data-vip-tier-perm],[data-starpass-vip-pill],[data-orders-local-pill],[data-order-side-keep],[data-orders-legacy-safe],[data-commerce-offline-pill],[data-commerce-wallet-persist],[data-workshop-instant-pill],[data-starpass-offline-pill],[data-tactical-item-hotkey],[data-dream-item-pouch],[data-checkout-head-direct],[data-checkout-exact-pill],[data-checkout-crosstab-pill],[data-commerce-card-nofee],[data-daily-keep-pill],[data-vip-shared-pill],[data-starpass-norenew-pill],[data-starpass-imm-perm],[data-skill-card-nolvloss],[data-tactical-item-nocd],[data-dream-item-instant],[data-checkout-perm-pill],[data-bones-direct-pill],[data-dream-nocd-pill],[data-orders-idemp-pill],[data-starpass-daily-perm],[data-starpass-crosstab-pill],[data-workshop-nofee-pill],[data-commerce-card-crosstab],[data-daily-offline-pill],[data-vip-nodecay-pill],[data-bundles-perm-pill],[data-hero-perm-pill],[data-stardust-direct-pill],[data-skill-card-nocd],[data-hero-chip-offline],[data-checkout-nofee-pill],[data-vip-instant-pill],[data-vip-tier-direct],[data-checkout-head-manual],[data-tactical-item-offline],[data-dream-item-offline],[data-order-side-nofee],[data-commerce-direct-pill],[data-commerce-wallet-nocap],[data-checkout-instant-pill],[data-starpass-atomic-pill],[data-bundles-atomic-pill],[data-orders-atomic-pill],[data-bones-atomic-pill],[data-workshop-atomic-pill],[data-tactical-atomic-pill],[data-hero-atomic-pill],[data-stardust-atomic-pill],[data-dream-atomic-pill],[data-commerce-card-atomic],[data-daily-atomic-pill],[data-vip-atomic-pill],[data-starpass-spec-pill],[data-checkout-spec-pill],[data-checkout-atomic-pill],[data-skill-card-atomic],[data-order-row-snap],[data-orders-legacy-snap],[data-commerce-astro-pill],[data-commerce-wallet-astro],[data-checkout-head-astro],[data-hero-chip-radio],[data-tactical-item-radio],[data-dream-item-radio],[data-vip-tier-magneto],[data-starpass-imm-magneto],[data-checkout-qr-magneto],[data-daily-helio-pill],[data-workshop-helio-pill],[data-orders-helio-pill],[data-vip-pyrgeo-pill],[data-bundles-pyrgeo-pill],[data-skill-card-pyrgeo],[data-bones-aethrio-pill],[data-stardust-aethrio-pill],[data-tactical-aethrio-pill],[data-hero-cyano-pill],[data-dream-cyano-pill],[data-checkout-cyano-pill],[data-commerce-card-diaphano],[data-order-side-diaphano],[data-orders-legacy-diaphano],[data-commerce-droso-pill],[data-starpass-droso-pill],[data-checkout-droso-pill],[data-commerce-wallet-atmo],[data-hero-chip-atmo],[data-checkout-atmo-pill],[data-commerce-erio-pill],[data-starpass-erio-pill],[data-checkout-head-erio],[data-starpass-daily-koni],[data-tactical-item-koni],[data-dream-item-koni],[data-vip-tier-scint],[data-order-row-scint],[data-checkout-qr-scint],[data-daily-chrono-pill],[data-vip-chrono-pill],[data-starpass-chrono-pill],[data-bundles-nepho-pill],[data-workshop-nepho-pill],[data-orders-nepho-pill],[data-heroes-seleno-pill],[data-tactical-seleno-pill],[data-dream-seleno-pill],[data-bones-astromic-pill],[data-stardust-astromic-pill],[data-checkout-astromic-pill],[data-daily-baro-pill],[data-vip-baro-pill],[data-starpass-baro-pill],[data-bundles-anemo-pill],[data-workshop-anemo-pill],[data-orders-anemo-pill],[data-heroes-hygro-pill],[data-tactical-hygro-pill],[data-dream-hygro-pill],[data-bones-thermo-pill],[data-stardust-thermo-pill],[data-checkout-thermo-pill],[data-daily-pluvio-pill],[data-vip-pluvio-pill],[data-starpass-pluvio-pill],[data-bundles-actino-pill],[data-workshop-actino-pill],[data-orders-actino-pill],[data-heroes-solari-pill],[data-tactical-solari-pill],[data-dream-solari-pill],[data-bones-albedo-pill],[data-stardust-albedo-pill],[data-checkout-albedo-pill],[data-daily-pyrano-pill],[data-vip-pyrano-pill],[data-starpass-pyrano-pill],[data-bundles-ceilo-pill],[data-workshop-ceilo-pill],[data-orders-ceilo-pill],[data-heroes-transmisso-pill],[data-tactical-transmisso-pill],[data-dream-transmisso-pill],[data-bones-lux-pill],[data-stardust-lux-pill],[data-checkout-lux-pill],[data-daily-ozono-pill],[data-vip-ozono-pill],[data-starpass-ozono-pill],[data-bundles-aerosol-pill],[data-workshop-aerosol-pill],[data-orders-aerosol-pill],[data-heroes-psychro-pill],[data-tactical-psychro-pill],[data-dream-psychro-pill],[data-bones-evapori-pill],[data-stardust-evapori-pill],[data-checkout-evapori-pill],[data-daily-barocyclo-pill],[data-vip-barocyclo-pill],[data-starpass-barocyclo-pill],[data-bundles-electro-pill],[data-workshop-electro-pill],[data-orders-electro-pill],[data-heroes-kerauno-pill],[data-tactical-kerauno-pill],[data-dream-kerauno-pill],[data-bones-meteorospec-pill],[data-stardust-meteorospec-pill],[data-checkout-meteorospec-pill],[data-daily-aurora-pill],[data-vip-aurora-pill],[data-starpass-aurora-pill],[data-bundles-magnetom-pill],[data-workshop-magnetom-pill],[data-orders-magnetom-pill],[data-heroes-iono-pill],[data-tactical-iono-pill],[data-dream-iono-pill],[data-bones-coronam-pill],[data-stardust-coronam-pill],[data-checkout-coronam-pill],[data-daily-spectropolar-pill],[data-vip-spectropolar-pill],[data-starpass-spectropolar-pill],[data-bundles-refractom-pill],[data-workshop-refractom-pill],[data-orders-refractom-pill],[data-heroes-pyrheliog-pill],[data-tactical-pyrheliog-pill],[data-dream-pyrheliog-pill],[data-bones-interferog-pill],[data-stardust-interferog-pill],[data-checkout-interferog-pill],[data-daily-bolideg-pill],[data-vip-bolideg-pill],[data-starpass-bolideg-pill],[data-bundles-zodiacog-pill],[data-workshop-zodiacog-pill],[data-orders-zodiacog-pill],[data-heroes-tellurog-pill],[data-tactical-tellurog-pill],[data-dream-tellurog-pill],[data-bones-selenopolar-pill],[data-stardust-selenopolar-pill],[data-checkout-selenopolar-pill],[data-daily-heliopolar-pill],[data-vip-heliopolar-pill],[data-starpass-heliopolar-pill],[data-bundles-cosmog-pill],[data-workshop-cosmog-pill],[data-orders-cosmog-pill],[data-heroes-echelleg-pill],[data-tactical-echelleg-pill],[data-dream-echelleg-pill],[data-bones-astropolar-pill],[data-stardust-astropolar-pill],[data-checkout-astropolar-pill],[data-daily-zeemanog-pill],[data-vip-zeemanog-pill],[data-starpass-zeemanog-pill],[data-bundles-chronomicrom-pill],[data-workshop-chronomicrom-pill],[data-orders-chronomicrom-pill],[data-heroes-heliometrog-pill],[data-tactical-heliometrog-pill],[data-dream-heliometrog-pill],[data-bones-dopplerog-pill],[data-stardust-dopplerog-pill],[data-checkout-dopplerog-pill],[data-daily-etalonog-pill],[data-vip-etalonog-pill],[data-starpass-etalonog-pill],[data-bundles-chromospherog-pill],[data-workshop-chromospherog-pill],[data-orders-chromospherog-pill],[data-heroes-aberratog-pill],[data-tactical-aberratog-pill],[data-dream-aberratog-pill],[data-bones-nutatog-pill],[data-stardust-nutatog-pill],[data-checkout-nutatog-pill],[data-daily-libratog-pill],[data-vip-libratog-pill],[data-starpass-libratog-pill],[data-bundles-precessiog-pill],[data-workshop-precessiog-pill],[data-orders-precessiog-pill],[data-heroes-occultog-pill],[data-tactical-occultog-pill],[data-dream-occultog-pill],[data-bones-granulog-pill],[data-stardust-granulog-pill],[data-checkout-granulog-pill],[data-daily-faculog-pill],[data-vip-faculog-pill],[data-starpass-faculog-pill],[data-bundles-asteroseismog-pill],[data-workshop-asteroseismog-pill],[data-orders-asteroseismog-pill],[data-heroes-astroluminog-pill],[data-tactical-astroluminog-pill],[data-dream-astroluminog-pill],[data-bones-spiculog-pill],[data-stardust-spiculog-pill],[data-checkout-spiculog-pill],[data-daily-heliotach-pill],[data-vip-heliotach-pill],[data-starpass-heliotach-pill],[data-bundles-astrotach-pill],[data-workshop-astrotach-pill],[data-orders-astrotach-pill],[data-heroes-coronascop-pill],[data-tactical-coronascop-pill],[data-dream-coronascop-pill],[data-bones-photopolar-pill],[data-stardust-photopolar-pill],[data-checkout-photopolar-pill],[data-daily-plageog-pill],[data-vip-plageog-pill],[data-starpass-plageog-pill],[data-bundles-selenotach-pill],[data-workshop-selenotach-pill],[data-orders-selenotach-pill],[data-heroes-astrogoniom-pill],[data-tactical-astrogoniom-pill],[data-dream-astrogoniom-pill]');
      if (walletPill) {
        event.preventDefault();
        walletPill.click();
      }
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

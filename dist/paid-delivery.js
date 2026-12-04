// 付款权益以严格持久化的浏览器账本为准，游戏存档只写自身净增减。
export const PAID_PROJECTION_KEY = 'tougaigu.paid-projection.v1';
export const PAID_DELIVERY_LOCK = 'tougaigu-native-payments';
export const WALLET_MUTATION_LOCK = 'tougaigu-wallet-actions';
export const PAYMENT_ORDER_NO = /^TG[0-9A-F]{30}$/;
const DB_NAME = 'tougaigu-paid-delivery';
const EMPTY = Object.freeze({ revision: 0, lastOrder: '', totalPaidFen: 0, firstBonusClaimed: [], starPassUntil: '', amounts: {} });
const projections = new WeakMap();
const walletViews = new WeakMap();

// 读取可重建的同步余额投影。同一个原始值仅解码一次。
export function readPaidProjection(storage) {
  if (!storage) return EMPTY;
  const raw = storage.getItem(PAID_PROJECTION_KEY);
  if (raw === null) return EMPTY;
  const cached = projections.get(storage);
  if (cached?.raw === raw) return cached.value;
  const value = JSON.parse(raw);
  if (!Number.isSafeInteger(value?.revision) || value.revision < 1 || !PAYMENT_ORDER_NO.test(value.lastOrder ?? '') ||
      !Number.isSafeInteger(value.totalPaidFen) || value.totalPaidFen < 1 || !Array.isArray(value.firstBonusClaimed) ||
      typeof value.starPassUntil !== 'string' || !value.amounts || typeof value.amounts !== 'object') throw new Error('PAYMENT_PROJECTION_INVALID');
  projections.set(storage, { raw, value });
  return value;
}

// 按服务端回执累加已核销金额与游戏权益，账本事务负责订单去重。
export function accumulatePaidDelivery(previous, receipt) {
  const amounts = { ...(previous?.amounts || {}) };
  const grants = { bones: receipt.grants.bones, stardust: receipt.grants.stardust, ...receipt.grants.survivorItems, ...receipt.grants.dreamItems };
  for (const [id, amount] of Object.entries(grants)) {
    const next = (amounts[id] || 0) + amount;
    if (!Number.isSafeInteger(next)) throw new Error('PAYMENT_TOTAL_LIMIT');
    if (next > 0) amounts[id] = next;
  }
  const totalPaidFen = (previous?.totalPaidFen || 0) + receipt.amountFen;
  if (!Number.isSafeInteger(totalPaidFen)) throw new Error('PAYMENT_TOTAL_LIMIT');
  const claimed = new Set(previous?.firstBonusClaimed || []);
  if (receipt.grants.firstBonusApplied) claimed.add(receipt.productId);
  const starPassUntil = previous?.starPassUntil || '';
  return { revision: (previous?.revision || 0) + 1, lastOrder: receipt.orderNo, totalPaidFen, amounts,
    firstBonusClaimed: [...claimed], starPassUntil: receipt.starPassUntil > starPassUntil ? receipt.starPassUntil : starPassUntil };
}

// 打开单独的交付库。每笔原单与累计投影在同一对象仓内提交。
async function openDeliveryDatabase() {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DB_NAME, 1);
    // 初始化独立的本地交付对象仓。
    request.onupgradeneeded = () => request.result.createObjectStore('delivery');
    // 打开失败或版本被阻塞时暂停支付交付。
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('PAYMENT_DATABASE_BLOCKED'));
    // 连接只在短事务期间存活。
    request.onsuccess = () => resolve(request.result);
  });
}

// 写入可重建投影，支付就绪与到账只在回读一致后生效。
function publishProjection(storage, value) {
  if (!value) {
    if (storage.getItem(PAID_PROJECTION_KEY) !== null) throw new Error('PAYMENT_DATABASE_MISSING');
    return;
  }
  const raw = JSON.stringify(value);
  if (storage.getItem(PAID_PROJECTION_KEY) !== raw) storage.setItem(PAID_PROJECTION_KEY, raw);
  if (storage.getItem(PAID_PROJECTION_KEY) !== raw) throw new Error('PAYMENT_PROJECTION_UNSAVED');
  projections.set(storage, { raw, value });
}

// 执行真正的浏览器事务。严格持久化完成事件发生后才允许服务端收取回执。
async function withDeliveryDatabase(write, operate) {
  const db = await openDeliveryDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = write ? db.transaction('delivery', 'readwrite', { durability: 'strict' }) : db.transaction('delivery');
      if (write && tx.durability !== 'strict') {
        tx.abort();
        reject(new Error('PAYMENT_DURABILITY_UNAVAILABLE'));
        return;
      }
      let result;
      let failure;
      // 完成完整事务后才交给调用方发布投影或发回执。
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure || tx.error || new Error('PAYMENT_TRANSACTION_ABORTED'));
      const store = tx.objectStore('delivery');
      const request = store.get('snapshot');
      // 在事务仍活动时读投影，执行业务条件和幂等写入。
      request.onsuccess = () => {
        operate(store, request.result, value => { result = value; }, error => {
          failure = error;
          tx.abort();
        });
      };
    });
  } finally {
    db.close();
  }
}

// 从持久账本恢复投影。收费页另外检查当前浏览器是否支持严格写入。
export async function restorePaidProjection(storage, requireDurability = false) {
  const value = await withDeliveryDatabase(requireDurability, (_store, snapshot, done) => done(snapshot));
  publishProjection(storage, value);
  return readPaidProjection(storage);
}

// 交付同一原单至多一次，并把订单收据与累计权益原子落盘。
export async function recordPaidDelivery(storage, receipt, requireCapacity) {
  const value = await withDeliveryDatabase(true, (store, snapshot, done, abort) => {
    const request = store.get(receipt.orderNo);
    // 重放同一已核销回执时只重新投影，无需重复占用库存容量。
    request.onsuccess = () => {
      try {
        if (request.result) {
          if (request.result !== JSON.stringify(receipt)) throw new Error('PAYMENT_RECEIPT_CONFLICT');
          done(snapshot);
          return;
        }
        requireCapacity();
        const next = accumulatePaidDelivery(snapshot, receipt);
        store.add(JSON.stringify(receipt), receipt.orderNo);
        store.put(next, 'snapshot');
        done(next);
      } catch (error) {
        abort(error);
      }
    };
  });
  publishProjection(storage, value);
  return value;
}

// 读取一个库存字段，金额表中的道具名和游玩存档中的字段名保持一致。
function amountAt(save, name, group) {
  const value = (group ? save?.[group] : save)?.[name];
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

// 更新存档的可展示余额字段。
function setAmount(save, name, group, value) {
  (group ? save[group] : save)[name] = value;
}

// 保存的未投影余额可以为负，表示已使用付款权益。旧版本以原字段为起点。
function baseAmount(raw, normalized, name, group) {
  const value = raw?.walletBase?.[name];
  return Number.isSafeInteger(value) ? value : amountAt(normalized, name, group);
}

// 余额始终同时考虑普通游戏净增减及已交付权益。
function visibleAmount(base, credit, limit) {
  return Math.max(0, Math.min(limit, base + credit));
}

// 把持久化权益投影到本次存档读取，记录普通修改开始前的实际值。
export function projectWallet(save, raw, storage, fields) {
  const projection = readPaidProjection(storage);
  const visible = {};
  for (const [name, group, limit] of fields) {
    visible[name] = visibleAmount(baseAmount(raw, save, name, group), projection.amounts[name] || 0, limit);
    setAmount(save, name, group, visible[name]);
  }
  walletViews.set(save, visible);
  return save;
}

// 将普通操作产生的差额合并到最新基数。付费增量在独立键中，旧快照无法覆盖。
export function composeWalletWrite(save, next, latest, normalizeLatest, storage, fields) {
  const projection = readPaidProjection(storage);
  const original = walletViews.get(save);
  const latestView = latest?.walletBase ? latest : normalizeLatest(latest);
  const base = {};
  for (const [name, group, limit] of fields) {
    const amount = amountAt(next, name, group);
    const latestBase = baseAmount(latest, latestView, name, group);
    const credit = projection.amounts[name] || 0;
    base[name] = original ? latestBase + amount - original[name] : amount - credit;
    setAmount(next, name, group, visibleAmount(base[name], credit, limit));
  }
  if (projection.revision || latest?.walletBase) next.walletBase = base;
  return next;
}

// 写入成功后推进当前实例的基数，连续写同一对象时不会反复应用差额。
export function rememberWalletWrite(save, next, fields) {
  const visible = {};
  for (const [name, group] of fields) {
    visible[name] = amountAt(next, name, group);
    setAmount(save, name, group, visible[name]);
  }
  walletViews.set(save, visible);
}

import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { computeProductGrants, getCommerceProduct, getStarPassStatus, STAR_PASS_SPEC } from '../dist/commerce.js';
import { WechatError } from './wechat.mjs';

export const ORDER_NO = /^TG[0-9A-F]{30}$/;
export const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const GAME_IDS = new Set(['dream', 'survivor']);
const QUERY_INTERVAL = 10_000;
const CLOSE_RETRY_DELAY = 60_000;
const QUOTE_LIFETIME = 12 * 60_000;
const PROVIDER_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+\-]\d{2}:\d{2})$/;

// API 只返回固定的业务错误类别，隐去提供商报文与私有数据。
export class PaymentError extends Error {
  // 为请求处理层提供状态码和公开错误分类。
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

// 使用散列隔离浏览器持有的会话令牌和数据库中的订单归属。
export function ownerHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

// 仅返回当前浏览器所属订单的必要信息，微信二维码链接和流水保留在服务端。
function publicOrder(order, now) {
  return {
    orderNo: order.id, productId: order.product, productName: order.name, amountFen: order.amount, status: order.state,
    payerAmountFen: order.payer_fen,
    createdAt: new Date(order.created).toISOString(), expiresAt: new Date(order.expires).toISOString(),
    canScan: order.state === 'pending' && Boolean(order.code) && order.expires > now,
    delivered: order.delivered !== null,
    receipt: order.state === 'paid' && order.delivered === null ? {
      orderNo: order.id, amountFen: order.amount, productId: order.product, grants: JSON.parse(order.grants),
      paidAt: new Date(order.paid).toISOString(), starPassUntil: order.pass_until,
    } : null,
  };
}

// 创建独立的 SQLite 账本，在向微信发起下单前落盘，并让持久事务涵盖核销和审计。
export function openLedger(path, { mchid, appid, gateway, clock = Date.now }) {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA synchronous=FULL;
    PRAGMA busy_timeout=3000;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS merchant (slot INTEGER PRIMARY KEY CHECK (slot=1), mchid TEXT NOT NULL, appid TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, request TEXT NOT NULL, product TEXT NOT NULL, name TEXT NOT NULL,
      game TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount > 0), attach TEXT NOT NULL, grants TEXT NOT NULL,
      created INTEGER NOT NULL, expires INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('creating','pending','closed','paid','refund')),
      code TEXT, transaction_id TEXT UNIQUE, paid INTEGER, payer_fen INTEGER CHECK(payer_fen BETWEEN 0 AND amount),
      pass_until TEXT, delivered INTEGER,
      next_query INTEGER NOT NULL DEFAULT 0, close_attempt INTEGER,
      UNIQUE(owner,request)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_live_order_per_browser ON orders(owner)
      WHERE state IN ('creating','pending') OR (state='paid' AND delivered IS NULL);
    CREATE INDEX IF NOT EXISTS order_history ON orders(owner,created DESC);
    CREATE TABLE IF NOT EXISTS payment_evidence (
      id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), source TEXT NOT NULL,
      digest TEXT NOT NULL, recorded INTEGER NOT NULL
    );
  `);
  db.prepare('INSERT OR IGNORE INTO merchant(slot,mchid,appid) VALUES (1,?,?)').run(mchid, appid);
  const bound = db.prepare('SELECT mchid,appid FROM merchant WHERE slot=1').get();
  if (bound.mchid !== mchid || bound.appid !== appid) {
    db.close();
    throw new Error('支付账本与当前商户或 AppID 不匹配');
  }

  const byId = db.prepare('SELECT * FROM orders WHERE id=?');
  const owned = db.prepare('SELECT * FROM orders WHERE owner=? AND id=?');
  const byRequest = db.prepare('SELECT * FROM orders WHERE owner=? AND request=?');
  const active = db.prepare(`SELECT * FROM orders WHERE owner=? AND
    (state IN ('creating','pending') OR (state='paid' AND delivered IS NULL))`);
  const paidProducts = db.prepare("SELECT DISTINCT product FROM orders WHERE owner=? AND state='paid'");
  const lastPass = db.prepare("SELECT MAX(pass_until) AS date FROM orders WHERE owner=? AND state='paid'");

  // 串行化涉及限购、单号唯一、付款和交付的数据库读写。
  function transaction(write) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = write();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  // 为该浏览器预留一笔订单，按服务端目录和已核实购买记录冻结应发商品权益。
  function reserve(owner, input) {
    const product = getCommerceProduct(input?.productId);
    if (!product || !GAME_IDS.has(input?.gameId) || !REQUEST_ID.test(input?.requestId ?? '') ||
        !Number.isInteger(input?.amountFen) || Object.keys(input).length !== 4) throw new PaymentError(400, 'INVALID_ORDER');
    if (input.amountFen !== product.amountFen) throw new PaymentError(409, 'PRICE_CHANGED');
    return transaction(() => {
      const previous = byRequest.get(owner, input.requestId);
      if (previous) {
        if (previous.product !== product.id || previous.game !== input.gameId || previous.amount !== product.amountFen) {
          throw new PaymentError(409, 'REQUEST_CONFLICT');
        }
        return { fresh: false, order: previous };
      }
      const existing = active.get(owner);
      if (existing) throw new PaymentError(409, 'OPEN_ORDER');
      const now = clock();
      const firstBonusClaimed = paidProducts.all(owner).map(row => row.product);
      const grants = computeProductGrants({ firstBonusClaimed }, product.id);
      if (!grants) throw new PaymentError(409, 'PRODUCT_LIMIT');
      if (product.id === STAR_PASS_SPEC.id) {
        const pass = getStarPassStatus({ starPassUntil: lastPass.get(owner).date }, new Date(now));
        if (pass.daysLeft + STAR_PASS_SPEC.durationDays > STAR_PASS_SPEC.maxStackDays) throw new PaymentError(409, 'PRODUCT_LIMIT');
      }
      const id = `TG${randomBytes(15).toString('hex').toUpperCase()}`;
      db.prepare(`INSERT INTO orders(id,owner,request,product,name,game,amount,attach,grants,created,expires,state,next_query)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,'creating',?)`).run(id, owner, input.requestId, product.id, product.name, input.gameId,
        product.amountFen, `tougaigu:${product.id}`, JSON.stringify(grants), now, now + QUOTE_LIFETIME, now + QUERY_INTERVAL);
      return { fresh: true, order: byId.get(id) };
    });
  }

  // 需要付款事实时，校对本地订单记录与签名交易的归属、商品、通道及人民币分值。
  function checkTrade(order, trade, isPaid, source = 'query') {
    if (!order || trade?.mchid !== mchid || trade.appid !== appid || trade.out_trade_no !== order.id ||
        (trade.attach !== undefined && trade.attach !== order.attach) ||
        (trade.trade_type !== undefined && trade.trade_type !== 'NATIVE')) throw new PaymentError(400, 'ORDER_MISMATCH');
    if (!isPaid) return;
    if (trade.attach !== order.attach || trade.trade_type !== 'NATIVE' ||
        trade.amount?.total !== order.amount || trade.amount.currency !== 'CNY' ||
        !/^\d{20,32}$/.test(trade.transaction_id ?? '') || !PROVIDER_TIME.test(trade.success_time ?? '')) {
      throw new PaymentError(400, 'PAYMENT_MISMATCH');
    }
    const paid = Date.parse(trade.success_time);
    if (!Number.isFinite(paid) || paid < order.created - 300_000 || paid > clock() + 300_000) {
      throw new PaymentError(400, 'PAYMENT_MISMATCH');
    }
    const { payer_total: payerTotal, payer_currency: payerCurrency } = trade.amount;
    if ((source === 'notify' && (payerTotal === undefined || payerCurrency === undefined)) ||
        (payerTotal !== undefined && (!Number.isInteger(payerTotal) || payerTotal < 0 || payerTotal > order.amount)) ||
        (payerCurrency !== undefined && payerCurrency !== 'CNY')) throw new PaymentError(400, 'PAYMENT_MISMATCH');
  }

  // 验证交易并在同一事务内持久化付款状态、唯一微信交易号和原报文摘要。
  function settle({ trade, evidence, eventId }, source) {
    return transaction(() => {
      const order = byId.get(trade?.out_trade_no ?? '');
      checkTrade(order, trade, true, source);
      if (trade.trade_state !== 'SUCCESS') throw new PaymentError(400, 'PAYMENT_MISMATCH');
      const id = eventId ? `notify:${eventId}` : `query:${order.id}:${trade.transaction_id}`;
      const prior = db.prepare('SELECT order_id,digest FROM payment_evidence WHERE id=?').get(id);
      if (prior && (prior.order_id !== order.id || (eventId && prior.digest !== evidence))) throw new PaymentError(409, 'EVENT_CONFLICT');
      if (order.state === 'paid') {
        const payer = trade.amount.payer_total ?? null;
        if (order.transaction_id !== trade.transaction_id ||
            (payer !== null && order.payer_fen !== null && order.payer_fen !== payer)) {
          throw new PaymentError(409, 'TRANSACTION_CONFLICT');
        }
        if (payer !== null && order.payer_fen === null) db.prepare('UPDATE orders SET payer_fen=? WHERE id=?').run(payer, order.id);
      } else {
        if (!['creating', 'pending'].includes(order.state) || db.prepare('SELECT id FROM orders WHERE transaction_id=?').get(trade.transaction_id)) {
          throw new PaymentError(409, 'TRANSACTION_CONFLICT');
        }
        let passUntil = null;
        const paid = Date.parse(trade.success_time);
        if (order.product === STAR_PASS_SPEC.id) {
          const previous = lastPass.get(order.owner).date;
          const paidDay = Date.parse(new Date(paid).toISOString().slice(0, 10));
          const start = Math.max(paidDay, previous ? Date.parse(previous) + 86_400_000 : paidDay);
          passUntil = new Date(start + (STAR_PASS_SPEC.durationDays - 1) * 86_400_000).toISOString().slice(0, 10);
        }
        db.prepare("UPDATE orders SET state='paid',transaction_id=?,paid=?,payer_fen=?,pass_until=?,code=NULL WHERE id=?")
          .run(trade.transaction_id, paid, trade.amount.payer_total ?? null, passUntil, order.id);
      }
      if (!prior) {
        db.prepare('INSERT INTO payment_evidence(id,order_id,source,digest,recorded) VALUES(?,?,?,?,?)')
          .run(id, order.id, source, evidence, clock());
      }
      return byId.get(order.id);
    });
  }

  // 只允许浏览器读取自有订单，避免通过猜测商户订单号取得支付内容。
  function requireOwned(owner, id) {
    const order = owned.get(owner, id);
    if (!order) throw new PaymentError(404, 'ORDER_NOT_FOUND');
    return order;
  }

  return {
    // 并发和重试共用同一商户订单号。提交回执丢失时保留原单待查。
    async create(owner, input) {
      const { fresh, order } = reserve(owner, input);
      if (fresh) {
        try {
          const code = await gateway.prepay(order);
          db.prepare("UPDATE orders SET code=?,state='pending' WHERE id=? AND state='creating'").run(code, order.id);
        } catch (error) {
          console.warn('tougaigu.pay.prepay', order.id, error instanceof WechatError ? error.code : 'UPSTREAM_UNKNOWN');
          // 微信以已验签的 4xx 明确拒绝时，下单请求未被受理。仍须查原商户单号确认微信侧确实无单，
          // 才关闭本地预留；验签失败、响应丢失、网络中断及查单异常一律按结果未知保留原单待对账。
          if (error instanceof WechatError && error.status >= 400 && error.status < 500) {
            try {
              await gateway.query(order);
            } catch (queryError) {
              if (queryError instanceof WechatError && queryError.code === 'ORDER_NOT_EXIST' && queryError.status === 404) {
                db.prepare("UPDATE orders SET state='closed',code=NULL WHERE id=? AND state='creating'").run(order.id);
                throw new PaymentError(409, 'PREPAY_REJECTED');
              }
            }
          }
        }
      }
      return publicOrder(byId.get(order.id), clock());
    },
    // 从持久账本恢复未完成订单并列出最近订单。待办独立读取以免历史分页遗漏。
    list(owner) {
      const now = clock();
      const order = active.get(owner);
      const rows = db.prepare('SELECT * FROM orders WHERE owner=? ORDER BY created DESC,id DESC LIMIT 50').all(owner);
      return { active: order ? publicOrder(order, now) : null, orders: rows.map(row => publicOrder(row, now)),
        claimedProducts: paidProducts.all(owner).map(row => row.product), starPassUntil: lastPass.get(owner).date };
    },
    // 按调用者曾保存的幂等键恢复下单应答，拒绝跨浏览器取单。
    recover(owner, requestId) {
      const order = byRequest.get(owner, requestId);
      if (!order) throw new PaymentError(404, 'ORDER_NOT_FOUND');
      return publicOrder(order, clock());
    },
    // 限频查原订单。关单未知后退避，并用新的已验签未支付状态核准下一次尝试。
    async check(owner, id) {
      const order = requireOwned(owner, id);
      const now = clock();
      if (!['creating', 'pending'].includes(order.state) || !db.prepare(`UPDATE orders SET next_query=?
        WHERE id=? AND next_query<=? AND state IN ('creating','pending')`).run(now + QUERY_INTERVAL, id, now).changes) {
        return publicOrder(order, now);
      }
      try {
        const result = await gateway.query(order);
        const trade = result.trade;
        checkTrade(order, trade, trade.trade_state === 'SUCCESS');
        if (trade.trade_state === 'SUCCESS') return publicOrder(settle(result, 'query'), clock());
        if (trade.trade_state === 'CLOSED' || trade.trade_state === 'REFUND') {
          const state = trade.trade_state === 'CLOSED' ? 'closed' : 'refund';
          db.prepare("UPDATE orders SET state=?,code=NULL WHERE id=? AND state IN ('creating','pending')").run(state, id);
        } else if (trade.trade_state === 'NOTPAY' && now >= order.expires) {
          const attempt = clock();
          const claimed = db.prepare(`UPDATE orders SET close_attempt=? WHERE id=? AND state IN ('creating','pending')
            AND (close_attempt IS NULL OR close_attempt<=?)`).run(attempt, id, attempt - CLOSE_RETRY_DELAY);
          if (claimed.changes) {
            await gateway.close(order);
            db.prepare("UPDATE orders SET state='closed',code=NULL WHERE id=? AND state IN ('creating','pending')").run(id);
          }
        }
      } catch (error) {
        if (error instanceof WechatError && error.code === 'ORDER_NOT_EXIST' && error.status === 404 &&
            order.state === 'creating' && now >= order.expires + 60_000) {
          db.prepare("UPDATE orders SET state='closed',code=NULL WHERE id=? AND state='creating'").run(id);
        } else {
          console.warn('tougaigu.pay.reconcile', order.id, error instanceof WechatError || error instanceof PaymentError ? error.code : 'UPSTREAM_UNKNOWN');
          throw new PaymentError(503, 'STATUS_UNAVAILABLE');
        }
      }
      return publicOrder(byId.get(id), clock());
    },
    // 回调的签名和解密校验发生在业务处理之前。重复通知也返回成功。
    notify(headers, body) {
      return settle(gateway.decodeNotify(headers, body), 'notify');
    },
    // 二维码仅开放给订单所属浏览器，超出结束时间不再提供可扫图。
    qr(owner, id) {
      const order = requireOwned(owner, id);
      if (!publicOrder(order, clock()).canScan) throw new PaymentError(404, 'QR_UNAVAILABLE');
      return order.code;
    },
    // 只接受已核销订单的幂等存档交付回执。
    acknowledge(owner, id) {
      const order = requireOwned(owner, id);
      if (order.state !== 'paid') throw new PaymentError(409, 'NOT_PAID');
      db.prepare('UPDATE orders SET delivered=COALESCE(delivered,?) WHERE id=?').run(clock(), id);
      return publicOrder(byId.get(id), clock());
    },
    // 关闭本进程持有的数据库句柄。
    close() {
      db.close();
    },
  };
}

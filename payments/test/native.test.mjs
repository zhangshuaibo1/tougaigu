import assert from 'node:assert/strict';
import { createCipheriv, generateKeyPairSync, randomUUID, sign, verify } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createPaymentHandler, API_PATH } from '../http.mjs';
import { openLedger } from '../ledger.mjs';
import { createWechatPay, validNativeCodeUrl } from '../wechat.mjs';

const merchant = generateKeyPairSync('rsa', { modulusLength: 2048 });
const provider = generateKeyPairSync('rsa', { modulusLength: 2048 });
const options = {
  mchid: '1234567890', appid: 'wx0123456789abcdef', merchantSerial: 'DEADBEEF',
  privateKey: merchant.privateKey, publicKeyId: 'PUB_KEY_ID_9', keys: new Map([['PUB_KEY_ID_9', provider.publicKey]]),
  apiV3Key: Buffer.alloc(32, 7), notifyUrl: 'https://pay.example.test' + API_PATH + '/wechat-notify',
};
const origin = 'https://game.example.test';
const sampleCode = 'weixin://wxpay/bizpayurl/up?pr=offline-fixture&groupid=00';

// 合成微信应答使用一份仅在本测试进程内存在的密钥。
function signed(body, now, secret = provider.privateKey) {
  const stamp = String(Math.floor(now / 1000));
  const nonce = 'fixture123';
  const message = Buffer.concat([Buffer.from(`${stamp}\n${nonce}\n`), body, Buffer.from('\n')]);
  return new Headers({
    'Wechatpay-Serial': options.publicKeyId, 'Wechatpay-Timestamp': stamp, 'Wechatpay-Nonce': nonce,
    'Wechatpay-Signature': sign('RSA-SHA256', message, secret).toString('base64'),
  });
}

// 建立独立的已签名提供商与本地账本，禁止测试访问任何外部网络。
function fixture(path = ':memory:') {
  let now = Date.parse('2026-12-02T18:00:00Z');
  const rows = new Map();
  const calls = [];
  let prepaySigned = true;
  let prepayRejection = null;
  let closeFails = false;
  let nextTransaction = 0;
  // 替代真实 HTTP 出站，并核验应用生成的商户授权签名。
  async function stub(url, request) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, 'https://api.mch.weixin.qq.com');
    const fields = Object.fromEntries([...request.headers.Authorization.matchAll(/([a-z_]+)="([^"]+)"/g)]
      .map(match => [match[1], match[2]]));
    assert.equal(fields.mchid, options.mchid);
    assert.equal(fields.serial_no, options.merchantSerial);
    assert.equal(request.headers['Wechatpay-Serial'], options.publicKeyId);
    const text = `${request.method}\n${parsed.pathname}${parsed.search}\n${fields.timestamp}\n${fields.nonce_str}\n${request.body ?? ''}\n`;
    assert.equal(verify('RSA-SHA256', Buffer.from(text), merchant.publicKey, Buffer.from(fields.signature, 'base64')), true);
    calls.push(`${request.method} ${parsed.pathname}`);
    const [, id] = /out-trade-no\/([A-Z0-9]+)/.exec(parsed.pathname) ?? [];
    if (parsed.pathname.endsWith('/native')) {
      const order = JSON.parse(request.body);
      assert.equal(order.notify_url, options.notifyUrl);
      assert.match(order.time_expire, /\+00:00$/);
      assert.deepEqual(order.amount, { total: order.amount.total, currency: 'CNY' });
      if (prepayRejection) {
        // 合成微信已验签的明确拒绝；keepOrder 用于验证「响应被拒但商户单已存在」的边界。
        if (prepayRejection.keepOrder) rows.set(order.out_trade_no, { ...order, trade_type: 'NATIVE', trade_state: 'NOTPAY' });
        const rejected = Buffer.from(JSON.stringify({ code: prepayRejection.code }));
        return new Response(rejected, { status: prepayRejection.status, headers: signed(rejected, now) });
      }
      rows.set(order.out_trade_no, { ...order, trade_type: 'NATIVE', trade_state: 'NOTPAY' });
      const body = Buffer.from(JSON.stringify({ code_url: sampleCode }));
      return new Response(body, { headers: signed(body, now, prepaySigned ? provider.privateKey : merchant.privateKey) });
    }
    if (parsed.pathname.endsWith('/close')) {
      if (closeFails) throw new Error('合成关单响应中断');
      rows.set(id, { ...rows.get(id), trade_state: 'CLOSED' });
      return new Response(null, { status: 204, headers: signed(Buffer.from(''), now) });
    }
    assert.equal(parsed.searchParams.get('mchid'), options.mchid);
    const row = rows.get(id);
    const body = Buffer.from(JSON.stringify(row ?? { code: 'ORDER_NOT_EXIST' }));
    return new Response(body, { status: row ? 200 : 404, headers: signed(body, now) });
  }

  const clock = () => now;
  const gateway = createWechatPay(options, { fetcher: stub, clock });
  // 模拟同一私有数据库与服务进程重新建立连接。
  const createLedger = () => openLedger(path, { ...options, gateway, clock });
  // 构造提供商确认的成功交易，可对金额和标识做回归变异。
  function paid(orderNo, overrides = {}) {
    const order = rows.get(orderNo);
    const trade = {
      ...order, trade_state: 'SUCCESS', transaction_id: String(++nextTransaction).padStart(32, '8'),
      success_time: new Date(now).toISOString(), amount: {
        total: order.amount.total, currency: 'CNY', payer_total: order.amount.total - 1, payer_currency: 'CNY',
      }, ...overrides,
    };
    rows.set(orderNo, trade);
    return trade;
  }

  // 模拟签名在外、AES-GCM 在内的微信成功通知，支持重放和错误签名用例。
  function notify(trade, { id = randomUUID(), secret = provider.privateKey, skew = 0, key = options.apiV3Key } = {}) {
    const nonce = 'fixture-iv12';
    const associated = 'transaction';
    const cipher = createCipheriv('aes-256-gcm', key, nonce);
    cipher.setAAD(Buffer.from(associated));
    const raw = Buffer.concat([cipher.update(JSON.stringify(trade)), cipher.final(), cipher.getAuthTag()]);
    const body = Buffer.from(JSON.stringify({ id, event_type: 'TRANSACTION.SUCCESS', resource_type: 'encrypt-resource',
      resource: { original_type: 'transaction', algorithm: 'AEAD_AES_256_GCM', nonce, associated_data: associated,
        ciphertext: raw.toString('base64') } }));
    return { headers: signed(body, now + skew, secret), body };
  }
  return { createLedger, paid, notify, calls, rows,
    step(ms) { now += ms; }, omitPrepaySignature() { prepaySigned = false; },
    rejectPrepay({ status = 400, code = 'INVALID_REQUEST', keepOrder = false } = {}) {
      prepayRejection = { status, code, keepOrder };
    },
    restorePrepay() { prepayRejection = null; },
    loseCloseResponse() { closeFails = true; }, restoreCloseResponse() { closeFails = false; } };
}

// 建立服务端定价核验需要的标准商品请求。
function product(productId = 'starter_pack_6', amountFen = 600) {
  return { productId, amountFen, gameId: 'dream', requestId: randomUUID() };
}

test('原样接收官方 /up 二维码和九喵走过的 Native 域名，拒绝错误目的地和重复参数', () => {
  assert.equal(validNativeCodeUrl(sampleCode), true);
  assert.equal(validNativeCodeUrl('weixin://wxpay/bizpayurl?pr=fixture'), true);
  assert.equal(validNativeCodeUrl('weixin://pay.weixin.qq.com/bizpayurl/up?groupid=00&pr=fixture'), true);
  assert.equal(validNativeCodeUrl('weixin://wxpay/bizpayurl?pr=fixture&pr=other'), false);
  assert.equal(validNativeCodeUrl('weixin://wxpay/bizpayurl?pr=%zz'), false);
  assert.equal(validNativeCodeUrl('weixin://wxpay/bizpayurl?mch_id=fixture'), false);
  assert.equal(validNativeCodeUrl('https://pay.weixin.qq.com/bizpayurl/up?pr=fixture'), false);
});

test('HTTP 下单需要同站会话，金额不符、跨浏览器查询、直接交付均拒绝', async t => {
  const demo = fixture();
  const ledger = demo.createLedger();
  const http = createServer(createPaymentHandler({ ledger, browserOrigin: origin, openForSales: true }));
  await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
  t.after(() => { http.close(); ledger.close(); });
  const base = `http://127.0.0.1:${http.address().port}${API_PATH}`;
  // 用真实 HTTP 调用隔离服务，Cookie 仅从服务端响应提取。
  const call = (path, method = 'GET', cookie = '', data, from = origin) => fetch(base + path, {
    method, headers: { Origin: from, ...(cookie ? { Cookie: cookie } : {}),
      ...(data ? { 'Content-Type': 'application/json' } : {}) }, body: data ? JSON.stringify(data) : undefined,
  });
  assert.equal((await call('/session', 'POST', '', undefined, 'https://invalid.test')).status, 403);
  assert.equal((await call('/orders', 'POST', '', product())).status, 401);
  const session = await call('/session', 'POST');
  assert.match(session.headers.get('set-cookie'), /; Secure; HttpOnly; SameSite=Strict$/);
  assert.equal((await session.json()).ready, true);
  const cookie = session.headers.get('set-cookie').split(';')[0];
  const second = (await call('/session', 'POST')).headers.get('set-cookie').split(';')[0];
  assert.equal((await call('/orders', 'POST', cookie, product('starter_pack_6', 1))).status, 409);
  assert.equal(demo.calls.length, 0);
  const input = product();
  const read = await call('/orders', 'POST', cookie, input);
  assert.equal(read.status, 200);
  const order = await read.json();
  assert.equal(order.status, 'pending');
  assert.equal(order.codeUrl, undefined);
  assert.equal((await (await call(`/requests/${input.requestId}`, 'GET', cookie)).json()).orderNo, order.orderNo);
  assert.equal((await call(`/requests/${input.requestId}`, 'GET', second)).status, 404);
  assert.equal((await (await call('/orders', 'POST', cookie, input)).json()).orderNo, order.orderNo);
  assert.equal(demo.calls.length, 1);
  assert.equal((await call('/orders', 'POST', cookie, product('star_pass_28', 2800))).status, 409);
  assert.equal((await call(`/orders/${order.orderNo}/qr`, 'GET', second)).status, 404);
  const qr = await call(`/orders/${order.orderNo}/qr`, 'GET', cookie);
  assert.match(qr.headers.get('content-type'), /^image\/svg\+xml/);
  assert.match(await qr.text(), /<svg/);
  assert.equal((await call(`/orders/${order.orderNo}/delivery`, 'POST', cookie)).status, 409);
  assert.equal((await call('/confirm-order', 'POST', cookie)).status, 404);
  const notification = demo.notify(demo.paid(order.orderNo));
  assert.equal((await fetch(`${base}/wechat-notify`, { method: 'POST', ...notification })).status, 204);
  const settled = await (await call('/orders', 'GET', cookie)).json();
  assert.equal(settled.active.receipt.grants.bones, 360);
  assert.equal((await call(`/orders/${order.orderNo}/delivery`, 'POST', cookie)).status, 200);
  assert.equal((await call(`/orders/${order.orderNo}/delivery`, 'POST', cookie)).status, 200);
  assert.equal((await (await call('/orders', 'GET', cookie)).json()).active, null);
});

test('超大请求体保留 BODY_TOO_LARGE 分类，不再误报 INVALID_JSON', async t => {
  const demo = fixture();
  const ledger = demo.createLedger();
  const http = createServer(createPaymentHandler({ ledger, browserOrigin: origin, openForSales: true }));
  await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
  t.after(() => { http.close(); ledger.close(); });
  const base = `http://127.0.0.1:${http.address().port}${API_PATH}`;
  const session = await fetch(`${base}/session`, { method: 'POST', headers: { Origin: origin } });
  const cookie = session.headers.get('set-cookie').split(';')[0];
  const response = await fetch(`${base}/orders`, {
    method: 'POST', headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...product(), padding: 'x'.repeat(129 * 1024) }),
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).code, 'BODY_TOO_LARGE');
  assert.equal(demo.calls.length, 0);
});

test('商户、AppID、商品、通道、优惠后实付、验签时差和密文全部核对', async t => {
  const demo = fixture();
  const ledger = demo.createLedger();
  t.after(() => ledger.close());
  const order = await ledger.create('fixture-owner', product());
  const trade = demo.paid(order.orderNo);
  // 逐个变异原始签名成功单的权威字段。
  for (const override of [
    { mchid: '1987654321' }, { appid: 'wx1234567890123456' }, { out_trade_no: 'TG' + '0'.repeat(30) },
    { trade_type: 'JSAPI' }, { attach: 'another-product' }, { trade_state: 'NOTPAY' },
    { amount: { ...trade.amount, total: 1 } }, { amount: { ...trade.amount, currency: 'USD' } },
    { amount: { ...trade.amount, payer_total: 601 } }, { amount: { ...trade.amount, payer_currency: 'USD' } },
  ]) {
    const event = demo.notify({ ...trade, ...override });
    assert.throws(() => ledger.notify(event.headers, event.body), /MISMATCH/);
  }
  for (const patch of [{ secret: merchant.privateKey }, { skew: 301_000 }, { key: Buffer.alloc(32, 8) }]) {
    const event = demo.notify(trade, patch);
    assert.throws(() => ledger.notify(event.headers, event.body), /(WX_SIGNATURE|WX_NOTIFY_FORMAT)/);
  }
  assert.equal(ledger.list('fixture-owner').active.receipt, null);
  const event = demo.notify(trade);
  ledger.notify(event.headers, event.body);
  ledger.notify(event.headers, event.body);
  assert.equal(ledger.list('fixture-owner').active.receipt.amountFen, 600);
  const second = await ledger.create('fixture-owner-two', product());
  const duplicateTrade = demo.paid(second.orderNo, { transaction_id: trade.transaction_id });
  const duplicate = demo.notify(duplicateTrade);
  assert.throws(() => ledger.notify(duplicate.headers, duplicate.body), /TRANSACTION_CONFLICT/);
});

test('未知预支付持久化，重启后的查询恢复原单，不重发微信下单', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'tougaigu-pay-fixture-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const demo = fixture(join(dir, 'orders.sqlite'));
  demo.omitPrepaySignature();
  const input = product();
  const initial = demo.createLedger();
  const order = await initial.create('browser', input);
  assert.equal(order.status, 'creating');
  assert.equal(order.canScan, false);
  initial.close();
  const resumed = demo.createLedger();
  assert.equal(resumed.recover('browser', input.requestId).orderNo, order.orderNo);
  assert.equal((await resumed.create('browser', input)).orderNo, order.orderNo);
  await assert.rejects(resumed.create('browser', product()), /OPEN_ORDER/);
  demo.step(20_000);
  demo.paid(order.orderNo);
  const paid = await resumed.check('browser', order.orderNo);
  assert.ok(paid.receipt);
  assert.equal(demo.calls.filter(call => call.includes('/native')).length, 1);
  assert.equal(resumed.acknowledge('browser', order.orderNo).delivered, true);
  await assert.rejects(resumed.create('browser', product()), /PRODUCT_LIMIT/);
  resumed.close();
});

test('微信明确拒绝预下单且查单确认无商户单时立即释放支付位，商户单已存在则保留对账', async t => {
  const rejectedDemo = fixture();
  rejectedDemo.rejectPrepay();
  const rejectedLedger = rejectedDemo.createLedger();
  t.after(() => rejectedLedger.close());
  const input = product();
  await assert.rejects(rejectedLedger.create('browser', input), /PREPAY_REJECTED/);
  const closed = rejectedLedger.recover('browser', input.requestId);
  assert.equal(closed.status, 'closed');
  assert.equal(rejectedLedger.list('browser').active, null);
  assert.equal(rejectedDemo.calls.filter(call => call.includes('/native')).length, 1);
  assert.ok(rejectedDemo.calls.includes(`GET /v3/pay/transactions/out-trade-no/${closed.orderNo}`));
  rejectedDemo.restorePrepay();
  assert.notEqual((await rejectedLedger.create('browser', product())).orderNo, closed.orderNo);

  // 同一拒绝语义下，若微信侧已存在商户单，绝不关闭本地预留。
  const existingDemo = fixture();
  existingDemo.rejectPrepay({ code: 'OUT_TRADE_NO_USED', keepOrder: true });
  const existingLedger = existingDemo.createLedger();
  t.after(() => existingLedger.close());
  const pending = await existingLedger.create('browser', product());
  assert.equal(pending.status, 'creating');
  assert.equal(existingLedger.list('browser').active.orderNo, pending.orderNo);
  await assert.rejects(existingLedger.create('browser', product()), /OPEN_ORDER/);
});

test('关单失联后跨重启保留退避，新的签名未支付状态只允许一个原单重试', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'tougaigu-pay-close-fixture-'));
  const demo = fixture(join(dir, 'orders.sqlite'));
  const initial = demo.createLedger();
  const input = product();
  const order = await initial.create('browser', input);
  demo.step(13 * 60_000);
  assert.throws(() => initial.qr('browser', order.orderNo), /QR_UNAVAILABLE/);
  demo.loseCloseResponse();
  await assert.rejects(initial.check('browser', order.orderNo), /STATUS_UNAVAILABLE/);
  initial.close();
  const ledger = demo.createLedger();
  t.after(() => { ledger.close(); rmSync(dir, { force: true, recursive: true }); });
  demo.step(20_000);
  const stillPending = await ledger.check('browser', order.orderNo);
  assert.equal(stillPending.status, 'pending');
  assert.equal(demo.calls.filter(call => call.endsWith('/close')).length, 1);
  await assert.rejects(ledger.create('browser', product()), /OPEN_ORDER/);
  demo.step(60_000);
  demo.restoreCloseResponse();
  await Promise.all([ledger.check('browser', order.orderNo), ledger.check('browser', order.orderNo)]);
  assert.equal(ledger.recover('browser', input.requestId).orderNo, order.orderNo);
  assert.equal(ledger.list('browser').active, null);
  assert.equal(ledger.list('browser').orders[0].status, 'closed');
  assert.equal(demo.calls.filter(call => call.endsWith('/close')).length, 2);
  for (const [index, method] of demo.calls.entries()) {
    if (method.endsWith('/close')) assert.equal(demo.calls[index - 1], `GET /v3/pay/transactions/out-trade-no/${order.orderNo}`);
  }
  assert.notEqual((await ledger.create('browser', product())).orderNo, order.orderNo);
});

test('关单应答丢失但签名查询已关闭时，不再重发关单', async t => {
  const demo = fixture();
  const ledger = demo.createLedger();
  t.after(() => ledger.close());
  const order = await ledger.create('browser', product());
  demo.step(13 * 60_000);
  demo.loseCloseResponse();
  await assert.rejects(ledger.check('browser', order.orderNo), /STATUS_UNAVAILABLE/);
  demo.rows.get(order.orderNo).trade_state = 'CLOSED';
  demo.step(60_000);
  assert.equal((await ledger.check('browser', order.orderNo)).status, 'closed');
  assert.equal(demo.calls.filter(call => call.endsWith('/close')).length, 1);
  assert.notEqual((await ledger.create('browser', product())).orderNo, order.orderNo);
});

test('同一浏览器的并发下单只占一个支付位，首充倍数和月卡限额由服务端决定', async t => {
  const demo = fixture();
  const ledger = demo.createLedger();
  t.after(() => ledger.close());
  const first = product('bones_pack_6');
  const competing = product('bones_pack_6');
  const [started, refused] = await Promise.allSettled([ledger.create('profile', first), ledger.create('profile', competing)]);
  assert.equal(started.status, 'fulfilled');
  assert.equal(refused.status, 'rejected');
  assert.match(refused.reason.message, /OPEN_ORDER/);
  assert.equal(demo.calls.length, 1);

  // 用经过签名的仿真通知完成一笔订单，读取及确认其持久交付权益。
  function finish(order) {
    const event = demo.notify(demo.paid(order.orderNo));
    ledger.notify(event.headers, event.body);
    const receipt = ledger.list('profile').active.receipt;
    ledger.acknowledge('profile', order.orderNo);
    return receipt;
  }

  assert.equal(finish(started.value).grants.bones, 600);
  assert.equal(finish(await ledger.create('profile', competing)).grants.bones, 300);
  for (let i = 1; i <= 12; i++) {
    const order = await ledger.create('profile', product('star_pass_28', 2800));
    const receipt = finish(order);
    assert.ok(receipt.starPassUntil);
  }
  await assert.rejects(ledger.create('profile', product('star_pass_28', 2800)), /PRODUCT_LIMIT/);
});

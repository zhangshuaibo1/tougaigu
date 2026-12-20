import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import { createDefaultSave } from '../../dist/content.js';
import { ACCOUNT_API_PATH, createAccountService, createMemoryAccountDrivers } from '../account-store.mjs';
import { createPaymentHandler } from '../http.mjs';

const ORIGIN = 'https://biu.tougaigu.cn';

/** 启动挂载账号与战绩服务的本地临时 HTTP 测试服务器。 */
async function startAccountServer() {
  let now = Date.parse('2026-12-13T18:00:00Z');
  const drivers = createMemoryAccountDrivers({ clock: () => now });
  const accountService = createAccountService({
    ...drivers,
    browserOrigin: ORIGIN,
    clock: () => now,
  });
  const handler = createPaymentHandler({
    ledger: null,
    browserOrigin: ORIGIN,
    openForSales: false,
    accountService,
  });
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}${ACCOUNT_API_PATH}`;
  return {
    baseUrl,
    drivers,
    accountService,
    /** 推进虚拟时钟毫秒数。 */
    advance(ms) { now += ms; },
    /** 关闭测试服务器。 */
    async close() {
      await new Promise((resolve) => server.close(resolve));
      await accountService.close();
    },
  };
}

/** 从 Set-Cookie 响应头提取键值对字符串供后续请求携带。 */
function extractCookie(res) {
  const raw = res.headers.get('set-cookie') || '';
  return raw.split(';')[0] || '';
}

test('用户注册、登录无损合并云存档、幂等战绩入库、防篡改限幅与排行榜去重全链路核验', async () => {
  const srv = await startAccountServer();
  try {
    // 1. 健康探针
    const hRes = await fetch(`${srv.baseUrl}/health`, { headers: { Origin: ORIGIN } });
    assert.equal(hRes.status, 200);
    assert.deepEqual(await hRes.json(), { ok: true, postgres: 'connected', redis: 'connected' });

    // 2. 跨站写请求拦截
    const badOrigin = await fetch(`${srv.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'boris', password: 'password123' }),
    });
    assert.equal(badOrigin.status, 403);

    // 3. 携带游客本地进度注册账号
    const guestSave = createDefaultSave();
    guestSave.bones = 240;
    guestSave.unlockedCharacters = ['bone', 'witch'];
    guestSave.settings.autoUpgrade.enabled = true;
    guestSave.settings.autoUpgrade.preset = 'offense';

    const regRes = await fetch(`${srv.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'StarBone_01',
        displayName: '星海小骨',
        password: 'StrongPassword!2026',
        save: guestSave,
      }),
    });
    assert.equal(regRes.status, 200);
    const cookie = extractCookie(regRes);
    assert.match(cookie, /^__Host-tougaigu-sid=[A-Za-z0-9_-]{43}$/);
    const regBody = await regRes.json();
    assert.equal(regBody.authenticated, true);
    assert.equal(regBody.user.displayName, '星海小骨');
    assert.equal(regBody.save.bones, 240);
    assert.deepEqual(regBody.save.unlockedCharacters, ['bone', 'witch']);
    assert.equal(regBody.save.settings.autoUpgrade.enabled, true);

    // 4. 重复账号名大小写不敏感冲突拒绝
    const dupRes = await fetch(`${srv.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'starbone_01', password: 'StrongPassword!2026' }),
    });
    assert.equal(dupRes.status, 409);

    // 5. 提交首场战绩 + 重复提交幂等保护 + 异常分数上限钳制
    const runPayload = {
      runId: 'run-uuid-0001',
      mode: 'standard',
      characterId: 'witch',
      time: 185.4,
      kills: 142,
      level: 11,
      score: 999_999_999,
      bosses: 1,
      maxCombo: 48,
      won: false,
      earnedBones: 95,
      upgrades: { orbit: 4, speed: 3 },
      evolutions: ['orbit'],
    };
    const runRes1 = await fetch(`${srv.baseUrl}/runs`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ run: runPayload }),
    });
    assert.equal(runRes1.status, 200);
    const runBody1 = await runRes1.json();
    assert.equal(runBody1.recorded, true);
    assert.equal(runBody1.rank, 1);

    const runRes2 = await fetch(`${srv.baseUrl}/runs`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ run: runPayload }),
    });
    assert.equal((await runRes2.json()).recorded, false);

    // 6. 排行榜只保留同玩家最高分且异常高分已被合理钳制
    const lbRes = await fetch(`${srv.baseUrl}/leaderboard?mode=standard`, { headers: { Origin: ORIGIN } });
    assert.equal(lbRes.status, 200);
    const lbBody = await lbRes.json();
    assert.equal(lbBody.entries.length, 1);
    assert.equal(lbBody.entries[0].displayName, '星海小骨');
    assert.equal(lbBody.entries[0].userId, regBody.user.id);
    assert.ok(Number.isFinite(lbBody.entries[0].time) && lbBody.entries[0].time >= 185);
    assert.ok(lbBody.entries[0].score < 500_000, 'Spoofed 999M score must be clamped to plausible ceiling');

    // 7. 退出登录后会话立即失效，重新登录时无损合并新游客解锁角色
    const outRes = await fetch(`${srv.baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: cookie },
    });
    assert.equal(outRes.status, 200);
    const meAfterOut = await fetch(`${srv.baseUrl}/auth/me`, { headers: { Cookie: cookie } });
    assert.equal((await meAfterOut.json()).authenticated, false);

    const secondDeviceSave = createDefaultSave();
    secondDeviceSave.bones = 310;
    secondDeviceSave.unlockedCharacters = ['bone', 'rogue'];
    const loginRes = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'starbone_01',
        password: 'StrongPassword!2026',
        save: secondDeviceSave,
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.save.bones, 310);
    assert.deepEqual(loginBody.save.unlockedCharacters.sort(), ['bone', 'rogue', 'witch']);
    assert.equal(loginBody.recentRuns.length, 1);

    // 7.5 服务端权威发放 100,000 骨片后：未刷新旧标签页提交 /sync 不会覆盖冲掉发放额度，随后消费购买可正常扣减且不重复发放
    const loginCookieForSync = extractCookie(loginRes);
    const grantedCloudSave = structuredClone(loginBody.save);
    grantedCloudSave.bones += 100_000;
    grantedCloudSave.serverGrantedBones = 100_000;
    await srv.drivers.store.saveProfile(regBody.user.id, grantedCloudSave, false);

    // 旧浏览器标签页仍持有旧存档（bones: 360, serverGrantedBones: 0）发起同步
    const staleTabSave = structuredClone(loginBody.save);
    staleTabSave.bones = 360;
    staleTabSave.serverGrantedBones = 0;
    const syncStaleRes = await fetch(`${srv.baseUrl}/sync`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: loginCookieForSync, 'Content-Type': 'application/json' },
      body: JSON.stringify({ save: staleTabSave }),
    });
    assert.equal(syncStaleRes.status, 200);
    const syncStaleBody = await syncStaleRes.json();
    assert.equal(syncStaleBody.save.bones, 100_360, 'Stale tab sync must preserve +100,000 server bone grant on top of local earnings');
    assert.equal(syncStaleBody.save.serverGrantedBones, 100_000);

    // 客户端收到 serverGrantedBones=100000 后正常解锁高阶角色（消费 8,880 骨片）并同步，余额正常扣减且伪造更高发放水位被拦截
    const spendSave = structuredClone(syncStaleBody.save);
    spendSave.bones -= 8_880;
    spendSave.unlockedCharacters.push('yaohua');
    spendSave.serverGrantedBones = 999_999; // 恶意伪造更高水位应被钳回 100,000
    const syncSpendRes = await fetch(`${srv.baseUrl}/sync`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Cookie: loginCookieForSync, 'Content-Type': 'application/json' },
      body: JSON.stringify({ save: spendSave }),
    });
    assert.equal(syncSpendRes.status, 200);
    const syncSpendBody = await syncSpendRes.json();
    assert.equal(syncSpendBody.save.bones, 91_480);
    assert.equal(syncSpendBody.save.serverGrantedBones, 100_000);

    // 8. 审计记录绝不包含明文密码
    const auditText = JSON.stringify(srv.drivers.store.audits);
    assert.ok(!auditText.includes('StrongPassword!2026'));

    // 9. 游客默认免登录可查询会话与历史单，但发起真实充值下单必须已登录星海账号
    const payServer = createServer(createPaymentHandler({
      ledger: {
        list: () => ({ active: null, orders: [], claimedProducts: [] }),
        create: async (_owner, input) => ({ orderNo: 'TG000000000000000000000000000099', productId: input.productId, amountFen: input.amountFen, status: 'pending' }),
      },
      browserOrigin: ORIGIN,
      openForSales: true,
      accountService: srv.accountService,
    }));
    await new Promise((resolve) => payServer.listen(0, '127.0.0.1', resolve));
    const payBase = `http://127.0.0.1:${payServer.address().port}/api/payments/tougaigu`;
    try {
      const sessRes = await fetch(`${payBase}/session`, { method: 'POST', headers: { Origin: ORIGIN } });
      assert.equal(sessRes.status, 200);
      const payCookie = extractCookie(sessRes);

      // 游客未登录：禁止发起充值下单（401 ACCOUNT_AUTH_REQUIRED）
      const guestOrderRes = await fetch(`${payBase}/orders`, {
        method: 'POST',
        headers: { Origin: ORIGIN, Cookie: payCookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: 'starter_pack_6', amountFen: 600, gameId: 'survivor', requestId: '11111111-1111-4111-8111-111111111111' }),
      });
      assert.equal(guestOrderRes.status, 401);
      assert.equal((await guestOrderRes.json()).code, 'ACCOUNT_AUTH_REQUIRED');

      // 已登录用户：携带支付会话 + 账号会话可正常创建充值订单
      const loginCookie = extractCookie(loginRes);
      const authedOrderRes = await fetch(`${payBase}/orders`, {
        method: 'POST',
        headers: { Origin: ORIGIN, Cookie: `${payCookie}; ${loginCookie}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: 'starter_pack_6', amountFen: 600, gameId: 'survivor', requestId: '22222222-2222-4222-8222-222222222222' }),
      });
      assert.equal(authedOrderRes.status, 200);
    } finally {
      await new Promise((resolve) => payServer.close(resolve));
    }
  } finally {
    await srv.close();
  }
});

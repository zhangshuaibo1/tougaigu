import { createServer } from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, lstatSync } from 'node:fs';
import { dirname, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import qrcode from 'qrcode-generator';
import { openLedger, ORDER_NO, REQUEST_ID, ownerHash, PaymentError } from './ledger.mjs';
import { createWechatPay, loadWechatOptions, readRawBody, WechatError } from './wechat.mjs';
import { ACCOUNT_API_PATH, createAccountService, createPostgresRedisDrivers } from './account-store.mjs';

export const API_PATH = '/api/payments/tougaigu';
const COOKIE_NAME = '__Host-tougaigu-pay';
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

// 读取此支付域名的浏览器专用令牌。重复 Cookie 一律拒绝使用。
function getToken(req) {
  const values = (req.headers.cookie || '').split(';').map(value => value.trim())
    .filter(value => value.startsWith(`${COOKIE_NAME}=`)).map(value => value.slice(COOKIE_NAME.length + 1));
  return values.length === 1 && TOKEN.test(values[0]) ? values[0] : null;
}

// 读取有限且无内容协商歧义的 JSON 请求。
async function readJson(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) throw new PaymentError(415, 'JSON_REQUIRED');
  // 读体阶段的限长/验签错误带独立分类，不能被 JSON 解析错误吞掉。
  const raw = await readRawBody(req);
  try {
    return JSON.parse(raw);
  } catch {
    throw new PaymentError(400, 'INVALID_JSON');
  }
}

// 禁止缓存任何支付响应，包括错误、二维码、账单和会话。
function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

// 把微信验签成功返回的 code_url 编码为标准二维码，保留四模块静区。
export function renderQrSvg(codeUrl) {
  const qr = qrcode(0, 'M');
  qr.addData(codeUrl, 'Byte');
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}

// 提供支付侧车与用户云存档/战绩接口。写入校验站点来源，查单和图片额外校验浏览器订单归属。
export function createPaymentHandler({ ledger, browserOrigin, openForSales = false, accountService = null }) {
  return async function handle(req, res) {
    const requestId = randomUUID();
    const origin = req.headers.origin;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Vary', 'Origin');
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (origin === browserOrigin) {
      res.setHeader('Access-Control-Allow-Origin', browserOrigin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    const reqPath = (req.url || '').split('?')[0];
    if (accountService && (reqPath === ACCOUNT_API_PATH || reqPath.startsWith(`${ACCOUNT_API_PATH}/`))) {
      await accountService.handle(req, res, { requestId });
      return;
    }
    try {
      const path = reqPath;
      if (!path.startsWith(`${API_PATH}/`)) throw new PaymentError(404, 'NOT_FOUND');
      if (req.method === 'POST' && path === `${API_PATH}/wechat-notify`) {
        ledger.notify(new Headers(req.headers), await readRawBody(req));
        res.writeHead(204).end();
        return;
      }
      if (origin && origin !== browserOrigin) throw new PaymentError(403, 'ORIGIN_DENIED');
      if (req.method === 'OPTIONS') {
        if (origin !== browserOrigin) throw new PaymentError(403, 'ORIGIN_DENIED');
        res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' }).end();
        return;
      }
      if (req.method === 'POST' && origin !== browserOrigin) throw new PaymentError(403, 'ORIGIN_DENIED');

      let token = getToken(req);
      if (req.method === 'POST' && path === `${API_PATH}/session`) {
        if (!token && openForSales) {
          token = randomBytes(32).toString('base64url');
          res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict`);
        }
        sendJson(res, 200, { protocol: 'tougaigu-native-v1', ready: openForSales, session: token !== null });
        return;
      }
      if (!token) throw new PaymentError(401, 'SESSION_REQUIRED');
      const owner = ownerHash(token);
      if (req.method === 'GET' && path === `${API_PATH}/orders`) {
        sendJson(res, 200, ledger.list(owner));
        return;
      }
      if (req.method === 'POST' && path === `${API_PATH}/orders`) {
        if (!openForSales) throw new PaymentError(503, 'CHECKOUT_UNAVAILABLE');
        if (accountService) {
          const authedUserId = await accountService.getAuthenticatedUserId(req);
          if (!authedUserId) throw new PaymentError(401, 'ACCOUNT_AUTH_REQUIRED');
        }
        sendJson(res, 200, await ledger.create(owner, await readJson(req)));
        return;
      }
      const [collection, id, action, extra] = path.slice(API_PATH.length + 1).split('/');
      if (req.method === 'GET' && collection === 'requests' && REQUEST_ID.test(id ?? '') && action === undefined) {
        sendJson(res, 200, ledger.recover(owner, id));
        return;
      }
      if (collection !== 'orders' || !ORDER_NO.test(id ?? '') || extra !== undefined) throw new PaymentError(404, 'NOT_FOUND');
      if (req.method === 'GET' && action === 'qr') {
        const svg = renderQrSvg(ledger.qr(owner, id));
        res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Content-Security-Policy': 'sandbox; default-src \'none\'',
          'Cross-Origin-Resource-Policy': 'same-site' });
        res.end(svg);
        return;
      }
      if (req.method === 'POST' && action === 'check') {
        sendJson(res, 200, await ledger.check(owner, id));
        return;
      }
      if (req.method === 'POST' && action === 'delivery') {
        sendJson(res, 200, ledger.acknowledge(owner, id));
        return;
      }
      throw new PaymentError(404, 'NOT_FOUND');
    } catch (error) {
      const status = error instanceof PaymentError ? error.status : error instanceof WechatError ? 400 : 503;
      const code = error instanceof PaymentError || error instanceof WechatError ? error.code : 'PAYMENT_UNAVAILABLE';
      console.warn('tougaigu.pay.request', requestId, status, code);
      sendJson(res, status, { code });
    }
  };
}

// 仅接受不带路径、端口或凭据的规范化 HTTPS Origin。
function trustedOrigin(value) {
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.origin !== value || url.port || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash || !/^[a-z0-9.-]+$/i.test(url.hostname) ||
      url.hostname.startsWith('.') || url.hostname.includes('..')) return null;
  return url;
}

// 游戏站与支付入口必须由部署显式配置；支付入口只能是同源或其子域。
function productionOrigins(env) {
  const browser = trustedOrigin(env.TOUGAIGU_PAY_WEB_ORIGIN);
  const api = trustedOrigin(env.TOUGAIGU_PAY_PUBLIC_ORIGIN);
  if (!browser || !api || (api.origin !== browser.origin &&
      !api.hostname.endsWith(`.${browser.hostname}`))) {
    throw new Error('必须指定 HTTPS 游戏站与同源/同站支付入口');
  }
  return { browserOrigin: browser.origin, apiOrigin: api.origin };
}

// 限制持久数据库及 WAL 文件位于当前运行用户拥有的私有目录。
function privateDatabase(path) {
  if (!path || !isAbsolute(path)) throw new Error('缺少私有数据库绝对路径');
  const dir = lstatSync(dirname(path));
  if (!dir.isDirectory() || (dir.mode & 0o077) || dir.uid !== process.getuid()) throw new Error('支付数据库目录必须为当前服务用户私有');
  for (const name of [path, `${path}-wal`, `${path}-shm`]) {
    if (!existsSync(name)) continue;
    const info = lstatSync(name);
    if (!info.isFile() || (info.mode & 0o077) || info.uid !== process.getuid()) throw new Error('支付数据库文件权限不符');
  }
  return path;
}

// 加载受保护的正式配置并绑定本机反向代理端口。启动不会调用微信或开单。
async function main() {
  process.umask(0o077);
  const env = process.env;
  const { browserOrigin, apiOrigin } = productionOrigins(env);
  const options = loadWechatOptions(env, `${apiOrigin}${API_PATH}/wechat-notify`);
  const dbFile = privateDatabase(env.TOUGAIGU_PAY_DB_FILE);
  if (process.argv.includes('--check')) {
    console.info('tougaigu.pay.check: 商户证书与私钥、公钥、APIv3 文件及账本目录通过本地预检');
    return;
  }
  const port = Number(env.TOUGAIGU_PAY_PORT || 8129);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('支付服务端口无效');
  const ledger = openLedger(dbFile, { ...options, gateway: createWechatPay(options) });
  let accountService = null;
  if (env.TOUGAIGU_POSTGRES_URL) {
    const drivers = await createPostgresRedisDrivers({
      postgresUrl: env.TOUGAIGU_POSTGRES_URL,
      redisUrl: env.TOUGAIGU_REDIS_URL || '',
      redisPrefix: env.TOUGAIGU_REDIS_PREFIX || 'tg42:',
    });
    accountService = createAccountService({ ...drivers, browserOrigin });
  }
  const openForSales = env.TOUGAIGU_PAY_OPEN === '1' && !process.argv.includes('--local-closed');
  const handler = createPaymentHandler({ ledger, browserOrigin, openForSales, accountService });
  const server = createServer({ requestTimeout: 10000, headersTimeout: 8000, maxHeaderSize: 8192 }, handler);
  server.listen(port, '127.0.0.1');
  for (const sig of ['SIGTERM', 'SIGINT']) {
    process.once(sig, () => {
      server.close(() => {
        accountService?.close().finally(() => process.exit(0));
      });
    });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error('tougaigu.pay.start: 无法加载私有支付配置、数据库或账本，通过受控环境检查字段和文件权限');
    process.exitCode = 1;
  });
}

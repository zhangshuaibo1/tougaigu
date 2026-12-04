import { X509Certificate, createDecipheriv, createHash, createPrivateKey, createPublicKey, randomBytes, sign, verify } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { isAbsolute } from 'node:path';

const WX_ORIGIN = 'https://api.mch.weixin.qq.com';
const SIGNATURE_TYPE = 'WECHATPAY2-SHA256-RSA2048';
const MAX_BODY = 128 * 1024;
const PUBLIC_KEY_ID = /^PUB_KEY_ID_[0-9]+$/;
const NATIVE_ROUTES = new Set(['weixin://wxpay/bizpayurl', 'weixin://wxpay/bizpayurl/up', 'weixin://pay.weixin.qq.com/bizpayurl/up']);
const VISIBLE_ASCII = /^[\x21-\x7e]+$/;

// 只记录协议错误类别，避免把支付报文、URL 或密钥带入日志。
export class WechatError extends Error {
  // 保留已验签的状态码供查单和关单判定。
  constructor(code, status = 0) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

// 把回调与查单的原始报文转为摘要，供本地核销审计关联。
function sha256(body) {
  return createHash('sha256').update(body).digest('hex');
}

// 按九喵 Native 校验合同接受微信二维码入口、唯一 pr 与可选 groupid，保留原始字符串供扫码。
export function validNativeCodeUrl(raw) {
  if (typeof raw !== 'string' || raw.length > 512 || !VISIBLE_ASCII.test(raw) || /[#\\]/.test(raw)) return false;
  const separator = raw.indexOf('?');
  if (separator < 0 || !NATIVE_ROUTES.has(raw.slice(0, separator))) return false;
  const seen = new Set();
  for (const pair of raw.slice(separator + 1).split('&')) {
    const equals = pair.indexOf('=');
    const key = pair.slice(0, equals);
    const encoded = pair.slice(equals + 1);
    if (equals < 0 || !['pr', 'groupid'].includes(key) || seen.has(key) || encoded.includes(';')) return false;
    try {
      if (!VISIBLE_ASCII.test(decodeURIComponent(encoded.replace(/\+/g, ' ')))) return false;
    } catch {
      return false;
    }
    seen.add(key);
  }
  return seen.has('pr');
}

// 读取用于签名、验签和解密的独立文件。私钥只接受当前进程可私有访问的路径。
function readMaterial(path, label, secret = false) {
  if (typeof path !== 'string' || !isAbsolute(path)) throw new Error(`缺少私有支付配置 ${label}`);
  const info = statSync(path);
  if (!info.isFile() || info.size > MAX_BODY || (secret && ((info.mode & 0o077) || info.uid !== process.getuid()))) {
    throw new Error(`支付配置 ${label} 的文件权限或格式不符`);
  }
  return readFileSync(path);
}

// 核对普通商户、原生支付 AppID、商户 API 证书、微信公钥和 APIv3 密钥。
export function loadWechatOptions(env, notifyUrl, now = Date.now()) {
  const mchid = env.TOUGAIGU_WXPAY_MCHID;
  const appid = env.TOUGAIGU_WXPAY_APPID;
  const publicKeyId = env.TOUGAIGU_WXPAY_PUBLIC_KEY_ID;
  if (!/^\d{8,16}$/.test(mchid) || !/^wx[a-f0-9]{16}$/.test(appid) || !PUBLIC_KEY_ID.test(publicKeyId)) {
    throw new Error('微信支付商户号、AppID 或微信支付公钥 ID 格式不符');
  }
  const privateKey = createPrivateKey(readMaterial(env.TOUGAIGU_WXPAY_MCH_KEY_FILE, '商户私钥', true));
  const cert = new X509Certificate(readMaterial(env.TOUGAIGU_WXPAY_MCH_CERT_FILE, '商户证书'));
  if (privateKey.asymmetricKeyType !== 'rsa' || privateKey.asymmetricKeyDetails.modulusLength !== 2048 ||
      !cert.checkPrivateKey(privateKey) || Date.parse(cert.validFrom) > now || Date.parse(cert.validTo) < now ||
      !cert.subject.split('\n').includes(`CN=${mchid}`)) {
    throw new Error('商户 API 证书、私钥、商户号或有效期不一致');
  }
  const publicKey = createPublicKey(readMaterial(env.TOUGAIGU_WXPAY_PUBLIC_KEY_FILE, '微信支付公钥'));
  if (publicKey.asymmetricKeyType !== 'rsa' || publicKey.asymmetricKeyDetails.modulusLength !== 2048 ||
      publicKey.equals(cert.publicKey)) throw new Error('微信支付公钥格式不符');
  const keys = new Map([[publicKeyId, publicKey]]);
  if (env.TOUGAIGU_WXPAY_PLATFORM_CERT_FILE) {
    const platform = new X509Certificate(readMaterial(env.TOUGAIGU_WXPAY_PLATFORM_CERT_FILE, '微信支付平台证书'));
    if (Date.parse(platform.validFrom) > now || Date.parse(platform.validTo) < now ||
        platform.publicKey.equals(cert.publicKey)) throw new Error('微信支付平台证书无效');
    keys.set(platform.serialNumber.toUpperCase(), platform.publicKey);
  }
  const apiV3 = readMaterial(env.TOUGAIGU_WXPAY_API_V3_FILE, 'APIv3 密钥', true).toString('utf8').replace(/\r?\n$/, '');
  if (!/^[\x21-\x7e]{32}$/.test(apiV3)) throw new Error('微信支付 APIv3 密钥必须为 32 字节');
  return { mchid, appid, merchantSerial: cert.serialNumber.toUpperCase(), privateKey, publicKeyId, keys,
    apiV3Key: Buffer.from(apiV3), notifyUrl };
}

// 流式读取有限大小的原始报文，保留验签使用的精确字节。
export async function readRawBody(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream ?? []) {
    size += chunk.length;
    if (size > MAX_BODY) throw new WechatError('BODY_TOO_LARGE');
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

// 按微信支付文档对原文、时间戳和随机数验签，并拒绝过期报文和未知序列号。
function verifyEnvelope(headers, body, keys, now) {
  const serial = headers.get('Wechatpay-Serial');
  const timestamp = headers.get('Wechatpay-Timestamp');
  const nonce = headers.get('Wechatpay-Nonce');
  const signature = headers.get('Wechatpay-Signature');
  const kind = headers.get('Wechatpay-Signature-Type');
  const key = keys.get(serial);
  if (!key || (kind && kind !== SIGNATURE_TYPE) || !/^\d{10}$/.test(timestamp) ||
      Math.abs(Math.floor(now / 1000) - Number(timestamp)) > 300 ||
      !/^[\x21-\x7e]{1,64}$/.test(nonce ?? '') || !/^[A-Za-z0-9+/]{342}==$/.test(signature ?? '')) {
    throw new WechatError('WX_SIGNATURE');
  }
  const message = Buffer.concat([Buffer.from(`${timestamp}\n${nonce}\n`), body, Buffer.from('\n')]);
  if (!verify('RSA-SHA256', message, key, Buffer.from(signature, 'base64'))) throw new WechatError('WX_SIGNATURE');
}

// 解密经过签名校验的成功通知，保留可用于重放去重的事件 ID。
function decodeNotify(headers, body, options, now) {
  verifyEnvelope(headers, body, options.keys, now);
  try {
    const event = JSON.parse(body);
    const resource = event.resource;
    if (event.event_type !== 'TRANSACTION.SUCCESS' || event.resource_type !== 'encrypt-resource' ||
        !/^[A-Za-z0-9_-]{1,64}$/.test(event.id ?? '') || resource?.original_type !== 'transaction' ||
        resource?.algorithm !== 'AEAD_AES_256_GCM' || typeof resource.nonce !== 'string' ||
        Buffer.byteLength(resource.nonce) !== 12 || typeof resource.ciphertext !== 'string' ||
        (resource.associated_data !== undefined && typeof resource.associated_data !== 'string')) {
      throw new WechatError('WX_NOTIFY_FORMAT');
    }
    const bytes = Buffer.from(resource.ciphertext, 'base64');
    const decipher = createDecipheriv('aes-256-gcm', options.apiV3Key, resource.nonce, { authTagLength: 16 });
    decipher.setAAD(Buffer.from(resource.associated_data ?? ''));
    decipher.setAuthTag(bytes.subarray(-16));
    const plaintext = Buffer.concat([decipher.update(bytes.subarray(0, -16)), decipher.final()]);
    return { eventId: event.id, trade: JSON.parse(plaintext), evidence: sha256(body) };
  } catch {
    throw new WechatError('WX_NOTIFY_FORMAT');
  }
}

// 建立普通商户 Native 渠道，只访问固定的微信支付 API 入口。
export function createWechatPay(options, { fetcher = globalThis.fetch, clock = Date.now } = {}) {
  // 构造商户签名请求，在认可返回数据前验证微信签名及应答码。
  async function request(method, path, payload) {
    const body = payload ? JSON.stringify(payload) : '';
    const timestamp = Math.floor(clock() / 1000);
    const nonce = randomBytes(16).toString('hex');
    const signature = sign('RSA-SHA256', Buffer.from(`${method}\n${path}\n${timestamp}\n${nonce}\n${body}\n`), options.privateKey).toString('base64');
    const authorization = `${SIGNATURE_TYPE} mchid="${options.mchid}",nonce_str="${nonce}",timestamp="${timestamp}",serial_no="${options.merchantSerial}",signature="${signature}"`;
    const response = await fetcher(`${WX_ORIGIN}${path}`, {
      method, body: payload ? body : undefined, redirect: 'error', signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: authorization,
        'Wechatpay-Serial': options.publicKeyId, 'User-Agent': 'Tougaigu-Pay/1.0' },
    });
    const raw = await readRawBody(response.body);
    verifyEnvelope(response.headers, raw, options.keys, clock());
    const data = raw.length ? JSON.parse(raw) : null;
    if (!response.ok) {
      const code = /^[A-Z_]{1,48}$/.test(data?.code ?? '') ? data.code : 'WX_REQUEST';
      throw new WechatError(code, response.status);
    }
    return { data, status: response.status, evidence: sha256(raw) };
  }

  return {
    // 提交已在本地持久化的商户订单，返回微信原样提供的二维码内容。
    async prepay(order) {
      const result = await request('POST', '/v3/pay/transactions/native', {
        appid: options.appid, mchid: options.mchid, description: order.name,
        out_trade_no: order.id, notify_url: options.notifyUrl, attach: order.attach,
        time_expire: new Date(order.expires).toISOString().replace(/\.\d{3}Z$/, '+00:00'),
        amount: { total: order.amount, currency: 'CNY' },
      });
      if (result.status !== 200 || !validNativeCodeUrl(result.data?.code_url)) throw new WechatError('WX_CODE_URL');
      return result.data.code_url;
    },
    // 仅以商户订单号分页路径查原单，返回签名验证后的交易事实。
    async query(order) {
      const result = await request('GET', `/v3/pay/transactions/out-trade-no/${order.id}?mchid=${options.mchid}`);
      if (result.status !== 200) throw new WechatError('WX_QUERY_STATUS');
      return { trade: result.data, evidence: result.evidence };
    },
    // 关单仅用于已查证且过期的待支付单。网络未知结果留待后续查询。
    async close(order) {
      const result = await request('POST', `/v3/pay/transactions/out-trade-no/${order.id}/close`, { mchid: options.mchid });
      if (result.status !== 204) throw new WechatError('WX_CLOSE_STATUS');
    },
    // 验签、解密并读取原生支付成功通知。
    decodeNotify(headers, body) {
      return decodeNotify(headers, body, options, clock());
    },
  };
}

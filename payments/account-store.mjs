import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';
import Redis from 'ioredis';
import { CHARACTERS, UPGRADES, createDefaultSave, validateSave, mergeSaves } from '../dist/content.js';
import { readRawBody } from './wechat.mjs';

const scrypt = promisify(scryptCb);
const { Pool } = pg;

export const ACCOUNT_API_PATH = '/api/tougaigu';
const HTTPS_SID_COOKIE = '__Host-tougaigu-sid';
const HTTP_SID_COOKIE = 'tougaigu_sid';
const SID_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const USERNAME_RE = /^[0-9A-Za-z_\-.@\u4e00-\u9fa5]{2,24}$/;
const DAILY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const SESSION_TTL_SEC = 30 * 24 * 3600;
const AUTH_RL_WINDOW_SEC = 60;
const AUTH_RL_MAX = 15;
const LB_CACHE_TTL_SEC = 15;
const VALID_MODES = new Set(['standard', 'endless', 'daily']);
const VALID_HEROES = new Set(CHARACTERS.map((c) => c.id));
const UPGRADE_MAX_BY_ID = new Map(UPGRADES.map((u) => [u.id, u.max]));
const VALID_EVOLUTIONS = new Set(['bone', 'orbit', 'frost', 'lightning', 'lance', 'aegis', 'crimson', 'galaxy', 'soul-ring', 'thunder', 'bone-storm', 'frost-nova', 'star-lance', 'solar-aegis', 'crimson-lotus', 'galaxy-vortex']);
const SERVER_WALLET_CEILING = 100_000_000;

/** 对齐服务端权威发放骨片水位：禁止客户端伪造更高发放额度，并将未同步的服务端新增充值骨片无损叠加至旧标签页存档。 */
export function reconcileServerGrantedSave(cloudSaveRaw, incomingSaveRaw) {
  const cloudSave = cloudSaveRaw && typeof cloudSaveRaw === 'object'
    ? validateSave({ version: 1, ...cloudSaveRaw })
    : createDefaultSave();
  const authGrant = Math.max(0, Math.floor(Number(cloudSave.serverGrantedBones) || 0));
  const cleanIncoming = validateSave({ version: 1, ...(incomingSaveRaw || {}) });
  const clientAckGrant = Math.min(authGrant, Math.max(0, Math.floor(Number(cleanIncoming.serverGrantedBones) || 0)));
  const unappliedGrant = Math.max(0, authGrant - clientAckGrant);
  cleanIncoming.serverGrantedBones = authGrant;
  if (unappliedGrant > 0) {
    cleanIncoming.bones = Math.min(SERVER_WALLET_CEILING, cleanIncoming.bones + unappliedGrant);
    cleanIncoming.unlockedCharacters = [
      'bone',
      ...new Set([...cloudSave.unlockedCharacters, ...cleanIncoming.unlockedCharacters].filter((id) => id !== 'bone')),
    ];
    cleanIncoming.achievements = [...new Set([...cloudSave.achievements, ...cleanIncoming.achievements])];
  }
  return cleanIncoming;
}

/** 面向 HTTP 层公开的账号与云数据业务异常。 */
export class AccountError extends Error {
  /** 构造携带 HTTP 状态码、公开错误码与中文用户提示的业务异常。 */
  constructor(status, code, message = code) {
    super(message);
    this.status = status;
    this.code = code;
    this.publicMessage = message;
  }
}

/** 计算令牌或客户端 IP 的单向 SHA-256 十六进制摘要，避免持久化明文敏感标识。 */
export function sha256Hex(value) {
  return createHash('sha256').update(String(value || '')).digest('hex');
}

/** 使用 scrypt 派生抗暴力破解的用户密码哈希串。 */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(Buffer.from(password, 'utf8'), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('hex')}$${Buffer.from(derived).toString('hex')}`;
}

/** 以恒定时间比较校验明文密码与已存储的 scrypt 密码哈希。 */
export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) return false;
  const salt = Buffer.from(parts[4], 'hex');
  const expected = Buffer.from(parts[5], 'hex');
  if (salt.length !== 16 || expected.length !== 64) return false;
  const actual = Buffer.from(await scrypt(Buffer.from(password, 'utf8'), salt, expected.length, { N, r, p }));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** 校验并规范化注册/登录账号标识与显示昵称。 */
function normalizeIdentity(body, requireDisplay = false) {
  const rawUser = typeof body?.username === 'string' ? body.username.trim() : '';
  if (!USERNAME_RE.test(rawUser)) {
    throw new AccountError(400, 'INVALID_USERNAME', '账号需为 2-24 位中文、字母、数字或常用符号。');
  }
  const password = typeof body?.password === 'string' ? body.password : '';
  if (password.length < 6 || password.length > 72) {
    throw new AccountError(400, 'INVALID_PASSWORD', '密码长度需在 6 到 72 位之间。');
  }
  const rawDisplay = typeof body?.displayName === 'string' ? body.displayName.trim() : '';
  const displayName = (rawDisplay || (requireDisplay ? rawUser : rawUser)).slice(0, 20);
  if (!displayName) {
    throw new AccountError(400, 'INVALID_DISPLAY_NAME', '请输入有效的显示昵称。');
  }
  return {
    username: rawUser,
    usernameNorm: rawUser.toLowerCase(),
    displayName,
    password,
  };
}

/** 校验并清洗单局完赛上报数据，包含基于击杀、时长与首领数的防篡改分数上限核验。 */
export function sanitizeRunSubmission(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new AccountError(400, 'INVALID_RUN', '战绩数据格式无效。');
  }
  const clientRunId = typeof raw.runId === 'string' ? raw.runId.trim().slice(0, 128) : '';
  if (!clientRunId || !/^[A-Za-z0-9_\-:.]{4,128}$/.test(clientRunId)) {
    throw new AccountError(400, 'INVALID_RUN_ID', '缺少有效的对局唯一标识。');
  }
  const mode = typeof raw.mode === 'string' && VALID_MODES.has(raw.mode) ? raw.mode : null;
  if (!mode) throw new AccountError(400, 'INVALID_MODE', '游戏模式无效。');
  const characterId = typeof raw.characterId === 'string' && VALID_HEROES.has(raw.characterId)
    ? (mode === 'daily' ? 'bone' : raw.characterId)
    : 'bone';
  const dailyKey = typeof raw.dailyKey === 'string' && DAILY_KEY_RE.test(raw.dailyKey) ? raw.dailyKey : null;
  const survivalSec = Math.round(Math.max(0, Math.min(86400, Number(raw.time) || 0)) * 100) / 100;
  const kills = Math.max(0, Math.min(1_000_000, Math.floor(Number(raw.kills) || 0)));
  const level = Math.max(1, Math.min(500, Math.floor(Number(raw.level) || 1)));
  const bosses = Math.max(0, Math.min(10_000, Math.floor(Number(raw.bosses) || 0)));
  const maxCombo = Math.max(0, Math.min(1_000_000, Math.floor(Number(raw.maxCombo) || 0)));
  const won = raw.won === true;
  const earnedBones = Math.max(0, Math.min(100_000, Math.floor(Number(raw.earnedBones ?? raw.earned) || 0)));
  const rawScore = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(raw.score) || 0)));
  const maxPlausibleScore = kills * 650 + Math.ceil(survivalSec) * 400 + bosses * 18000 + (won ? 5000 : 0) + 25000;
  const score = Math.min(rawScore, maxPlausibleScore);

  const upgrades = {};
  if (raw.upgrades && typeof raw.upgrades === 'object' && !Array.isArray(raw.upgrades)) {
    for (const [id, maxLvl] of UPGRADE_MAX_BY_ID.entries()) {
      const lvl = Math.floor(Number(raw.upgrades[id]) || 0);
      if (lvl > 0) upgrades[id] = Math.min(maxLvl, lvl);
    }
  }
  const evolutions = Array.isArray(raw.evolutions)
    ? [...new Set(raw.evolutions.filter((e) => typeof e === 'string' && VALID_EVOLUTIONS.has(e)))].slice(0, 8)
    : [];

  return {
    clientRunId,
    mode,
    dailyKey,
    characterId,
    survivalSec,
    kills,
    level,
    score,
    bosses,
    maxCombo,
    won,
    earnedBones,
    upgrades,
    evolutions,
  };
}

/** 创建基于 PostgreSQL 18 连接池与 Redis 8 的生产持久化与高速缓存驱动。 */
export async function createPostgresRedisDrivers({ postgresUrl, redisUrl, redisPrefix = 'tg42:' }) {
  const pool = new Pool({
    connectionString: postgresUrl,
    max: 12,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
  await pool.query('SELECT 1');

  let redis = null;
  if (redisUrl) {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: true,
    });
    await redis.connect();
    await redis.ping();
  }

  /** 将数据库行格式化为前端公开战绩对象。 */
  const formatRunRow = (row) => ({
    id: row.id,
    runId: row.client_run_id,
    mode: row.mode,
    dailyKey: row.daily_key ? String(row.daily_key).slice(0, 10) : null,
    characterId: row.character_id,
    time: Number(row.survival_sec),
    kills: Number(row.kills),
    level: Number(row.level),
    score: Number(row.score),
    bosses: Number(row.bosses),
    maxCombo: Number(row.max_combo),
    won: Boolean(row.won),
    earnedBones: Number(row.earned_bones),
    upgrades: row.upgrades_json || {},
    evolutions: row.evolutions_json || [],
    createdAt: new Date(row.created_at).toISOString(),
  });

  const store = {
    /** 检查 PostgreSQL 18 实时连通状态。 */
    async health() {
      await pool.query('SELECT 1');
      return 'connected';
    },
    /** 按规范化账号名查询用户记录。 */
    async findUserByUsernameNorm(usernameNorm) {
      const { rows } = await pool.query(
        'SELECT id, username, username_norm, display_name, password_hash, created_at FROM tg_users WHERE username_norm = $1',
        [usernameNorm]
      );
      return rows[0] || null;
    },
    /** 按用户 UUID 查询用户基本信息与云存档。 */
    async getUserWithProfile(userId) {
      const { rows } = await pool.query(
        `SELECT u.id, u.username, u.display_name, u.created_at, p.save_json, p.revision, p.updated_at
         FROM tg_users u
         LEFT JOIN tg_profiles p ON p.user_id = u.id
         WHERE u.id = $1`,
        [userId]
      );
      return rows[0] || null;
    },
    /** 在单个事务中创建新用户及初始云端存档。 */
    async createUser({ id, username, usernameNorm, displayName, passwordHash, initialSave }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const uRes = await client.query(
          `INSERT INTO tg_users (id, username, username_norm, display_name, password_hash)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (username_norm) DO NOTHING
           RETURNING id, username, display_name, created_at`,
          [id, username, usernameNorm, displayName, passwordHash]
        );
        if (!uRes.rows.length) {
          await client.query('ROLLBACK');
          return null;
        }
        await client.query(
          `INSERT INTO tg_profiles (user_id, save_json, revision) VALUES ($1, $2::jsonb, 1)`,
          [id, JSON.stringify(initialSave)]
        );
        await client.query('COMMIT');
        return { user: uRes.rows[0], save: initialSave, revision: 1 };
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
    /** 更新用户登录时间并保存合并后的云端存档。 */
    async saveProfile(userId, nextSave, touchLogin = false) {
      if (touchLogin) {
        await pool.query('UPDATE tg_users SET last_login_at = NOW() WHERE id = $1', [userId]);
      }
      const { rows } = await pool.query(
        `INSERT INTO tg_profiles (user_id, save_json, revision, updated_at)
         VALUES ($1, $2::jsonb, 1, NOW())
         ON CONFLICT (user_id) DO UPDATE
         SET save_json = EXCLUDED.save_json,
             revision = tg_profiles.revision + 1,
             updated_at = NOW()
         RETURNING revision`,
        [userId, JSON.stringify(nextSave)]
      );
      return Number(rows[0]?.revision || 1);
    },
    /** 持久化登录会话摘要记录。 */
    async createSession({ tokenHash, userId, expiresAt, userAgent }) {
      await pool.query(
        `INSERT INTO tg_sessions (token_hash, user_id, expires_at, user_agent)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (token_hash) DO UPDATE SET expires_at = EXCLUDED.expires_at, last_seen_at = NOW()`,
        [tokenHash, userId, new Date(expiresAt).toISOString(), String(userAgent || '').slice(0, 240)]
      );
    },
    /** 通过会话令牌摘要回查未过期的有效用户 ID。 */
    async findSessionUserId(tokenHash, nowMs) {
      const { rows } = await pool.query(
        'SELECT user_id FROM tg_sessions WHERE token_hash = $1 AND expires_at > $2',
        [tokenHash, new Date(nowMs).toISOString()]
      );
      return rows[0]?.user_id || null;
    },
    /** 撤销并删除指定会话令牌摘要。 */
    async deleteSession(tokenHash) {
      await pool.query('DELETE FROM tg_sessions WHERE token_hash = $1', [tokenHash]);
    },
    /** 幂等写入单局完赛战绩并计算该玩家在对应模式排行榜中的最新名次。 */
    async recordRun(userId, run, nextSave = null) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const ins = await client.query(
          `INSERT INTO tg_runs (
            id, user_id, client_run_id, mode, daily_key, character_id,
            survival_sec, kills, level, score, bosses, max_combo, won, earned_bones,
            upgrades_json, evolutions_json
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb)
          ON CONFLICT (user_id, client_run_id) DO NOTHING
          RETURNING id`,
          [
            randomUUID(), userId, run.clientRunId, run.mode, run.dailyKey, run.characterId,
            run.survivalSec, run.kills, run.level, run.score, run.bosses, run.maxCombo,
            run.won, run.earnedBones, JSON.stringify(run.upgrades), JSON.stringify(run.evolutions),
          ]
        );
        let revision = null;
        if (nextSave) {
          const pRes = await client.query(
            `INSERT INTO tg_profiles (user_id, save_json, revision, updated_at)
             VALUES ($1, $2::jsonb, 1, NOW())
             ON CONFLICT (user_id) DO UPDATE
             SET save_json = EXCLUDED.save_json,
                 revision = tg_profiles.revision + 1,
                 updated_at = NOW()
             RETURNING revision`,
            [userId, JSON.stringify(nextSave)]
          );
          revision = Number(pRes.rows[0]?.revision || 1);
        }
        await client.query('COMMIT');
        const rankRes = run.mode === 'daily' && run.dailyKey
          ? await pool.query(
            `SELECT 1 + COUNT(*)::int AS rank FROM (
               SELECT user_id, MAX(score) AS best_score
               FROM tg_runs WHERE mode = 'daily' AND daily_key = $1
               GROUP BY user_id
             ) b WHERE b.best_score > $2`,
            [run.dailyKey, run.score]
          )
          : await pool.query(
            `SELECT 1 + COUNT(*)::int AS rank FROM (
               SELECT user_id, MAX(score) AS best_score
               FROM tg_runs WHERE mode = $1
               GROUP BY user_id
             ) b WHERE b.best_score > $2`,
            [run.mode, run.score]
          );
        return {
          recorded: ins.rows.length > 0,
          rank: Number(rankRes.rows[0]?.rank || 1),
          revision,
        };
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
    /** 查询指定用户最近 N 场云端战绩明细。 */
    async listUserRuns(userId, limit = 20) {
      const cap = Math.max(1, Math.min(50, Number(limit) || 20));
      const { rows } = await pool.query(
        'SELECT * FROM tg_runs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, cap]
      );
      return rows.map(formatRunRow);
    },
    /** 查询全站模式最高分排行榜（每位玩家取最佳成绩，前 20 名）。 */
    async queryLeaderboard(mode, dailyKey = null, limit = 20) {
      const cap = Math.max(1, Math.min(50, Number(limit) || 20));
      const params = mode === 'daily' && dailyKey ? [mode, dailyKey, cap] : [mode, cap];
      const whereClause = mode === 'daily' && dailyKey ? 'r.mode = $1 AND r.daily_key = $2' : 'r.mode = $1';
      const limitParam = mode === 'daily' && dailyKey ? '$3' : '$2';
      const { rows } = await pool.query(
        `SELECT best.user_id, best.display_name, best.character_id, best.score, best.survival_sec,
                best.kills, best.level, best.max_combo, best.won, best.evolutions_json, best.created_at
         FROM (
           SELECT DISTINCT ON (r.user_id)
             r.user_id, u.display_name, r.character_id, r.score, r.survival_sec,
             r.kills, r.level, r.max_combo, r.won, r.evolutions_json, r.created_at
           FROM tg_runs r
           JOIN tg_users u ON u.id = r.user_id
           WHERE ${whereClause}
           ORDER BY r.user_id, r.score DESC, r.survival_sec DESC, r.created_at ASC
         ) best
         ORDER BY best.score DESC, best.survival_sec DESC, best.created_at ASC
         LIMIT ${limitParam}`,
        params
      );
      return rows.map((row, idx) => ({
        rank: idx + 1,
        userId: row.user_id,
        displayName: row.display_name,
        characterId: row.character_id,
        score: Number(row.score),
        time: Number(row.survival_sec),
        kills: Number(row.kills),
        level: Number(row.level),
        maxCombo: Number(row.max_combo),
        won: Boolean(row.won),
        evolutions: row.evolutions_json || [],
        createdAt: new Date(row.created_at).toISOString(),
      }));
    },
    /** 记录不含密码与会话明文的敏感身份操作审计日志。 */
    async recordAudit({ userId = null, action, requestId, ipHash, outcome, detail = {} }) {
      await pool.query(
        `INSERT INTO tg_audit_events (user_id, action, request_id, ip_hash, outcome, detail)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
        [userId, action, requestId, ipHash, outcome, JSON.stringify(detail)]
      );
    },
    /** 安全关闭连接池。 */
    async close() {
      await pool.end();
    },
  };

  const cache = {
    /** 检查 Redis 8 实时连通状态。 */
    async health() {
      if (!redis) return 'disabled';
      const pong = await redis.ping();
      return pong === 'PONG' ? 'connected' : 'degraded';
    },
    /** 从 Redis 读取缓存的会话用户 ID。 */
    async getSession(tokenHash) {
      if (!redis) return null;
      return await redis.get(`${redisPrefix}sess:${tokenHash}`);
    },
    /** 将会话用户 ID 写入 Redis 并设置秒级过期时间。 */
    async setSession(tokenHash, userId, ttlSec = SESSION_TTL_SEC) {
      if (!redis) return;
      await redis.set(`${redisPrefix}sess:${tokenHash}`, userId, 'EX', ttlSec);
    },
    /** 从 Redis 立即失效删除指定会话。 */
    async deleteSession(tokenHash) {
      if (!redis) return;
      await redis.del(`${redisPrefix}sess:${tokenHash}`);
    },
    /** 基于客户端 IP 哈希执行认证接口滑动窗口限流。 */
    async checkRateLimit(bucketKey, maxHits = AUTH_RL_MAX, windowSec = AUTH_RL_WINDOW_SEC) {
      if (!redis) return true;
      const fullKey = `${redisPrefix}rl:${bucketKey}`;
      const count = await redis.incr(fullKey);
      if (count === 1) await redis.expire(fullKey, windowSec);
      return count <= maxHits;
    },
    /** 读取 Redis 缓存的排行榜快照。 */
    async getLeaderboard(cacheKey) {
      if (!redis) return null;
      const raw = await redis.get(`${redisPrefix}lb:${cacheKey}`);
      return raw ? JSON.parse(raw) : null;
    },
    /** 写入 Redis 排行榜短期缓存快照。 */
    async setLeaderboard(cacheKey, payload, ttlSec = LB_CACHE_TTL_SEC) {
      if (!redis) return;
      await redis.set(`${redisPrefix}lb:${cacheKey}`, JSON.stringify(payload), 'EX', ttlSec);
    },
    /** 在新战绩入库后主动清理对应模式的排行榜缓存。 */
    async invalidateLeaderboard(mode, dailyKey = null) {
      if (!redis) return;
      const keys = [`${redisPrefix}lb:${mode}:all`];
      if (dailyKey) keys.push(`${redisPrefix}lb:daily:${dailyKey}`);
      await redis.del(...keys);
    },
    /** 安全关闭 Redis 连接。 */
    async close() {
      if (redis) await redis.quit();
    },
  };

  return { store, cache };
}

/** 创建零外部网络依赖的内存版 PG+Redis 等价驱动，供离线自动化单元测试使用。 */
export function createMemoryAccountDrivers({ clock = Date.now } = {}) {
  const usersById = new Map();
  const userIdByNorm = new Map();
  const profiles = new Map();
  const sessions = new Map();
  const runs = [];
  const audits = [];
  const kv = new Map();
  const counters = new Map();

  const store = {
    /** 返回内存存储健康状态。 */
    async health() { return 'connected'; },
    /** 按规范化账号查询内存用户。 */
    async findUserByUsernameNorm(norm) {
      const id = userIdByNorm.get(norm);
      return id ? usersById.get(id) : null;
    },
    /** 按用户 ID 获取内存用户与存档。 */
    async getUserWithProfile(userId) {
      const u = usersById.get(userId);
      if (!u) return null;
      const p = profiles.get(userId);
      return {
        ...u,
        save_json: p?.save ?? createDefaultSave(),
        revision: p?.revision ?? 1,
        updated_at: p?.updatedAt ?? u.created_at,
      };
    },
    /** 原子注册内存新用户并初始化存档。 */
    async createUser({ id, username, usernameNorm, displayName, passwordHash, initialSave }) {
      if (userIdByNorm.has(usernameNorm)) return null;
      const nowIso = new Date(clock()).toISOString();
      const u = { id, username, username_norm: usernameNorm, display_name: displayName, password_hash: passwordHash, created_at: nowIso };
      usersById.set(id, u);
      userIdByNorm.set(usernameNorm, id);
      profiles.set(id, { save: structuredClone(initialSave), revision: 1, updatedAt: nowIso });
      return { user: u, save: initialSave, revision: 1 };
    },
    /** 更新内存云存档并递增版本号。 */
    async saveProfile(userId, nextSave) {
      const prev = profiles.get(userId) || { revision: 0 };
      const rev = prev.revision + 1;
      profiles.set(userId, { save: structuredClone(nextSave), revision: rev, updatedAt: new Date(clock()).toISOString() });
      return rev;
    },
    /** 创建内存持久会话。 */
    async createSession({ tokenHash, userId, expiresAt }) {
      sessions.set(tokenHash, { userId, expiresAt });
    },
    /** 查询未过期的内存会话。 */
    async findSessionUserId(tokenHash, nowMs) {
      const s = sessions.get(tokenHash);
      if (!s || s.expiresAt <= nowMs) return null;
      return s.userId;
    },
    /** 删除内存会话。 */
    async deleteSession(tokenHash) {
      sessions.delete(tokenHash);
    },
    /** 幂等记录内存完赛战绩并计算名次。 */
    async recordRun(userId, run, nextSave = null) {
      const dup = runs.some((r) => r.userId === userId && r.clientRunId === run.clientRunId);
      if (!dup) {
        runs.push({
          id: randomUUID(),
          userId,
          ...structuredClone(run),
          createdAt: new Date(clock()).toISOString(),
        });
      }
      let revision = null;
      if (nextSave) revision = await this.saveProfile(userId, nextSave);
      const board = await this.queryLeaderboard(run.mode, run.dailyKey, 1000);
      const found = board.find((item) => item.userId === userId);
      return { recorded: !dup, rank: found ? found.rank : 1, revision };
    },
    /** 查询指定用户最近战绩列表。 */
    async listUserRuns(userId, limit = 20) {
      return runs
        .filter((r) => r.userId === userId)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, limit)
        .map((r) => ({
          id: r.id,
          runId: r.clientRunId,
          mode: r.mode,
          dailyKey: r.dailyKey,
          characterId: r.characterId,
          time: r.survivalSec,
          kills: r.kills,
          level: r.level,
          score: r.score,
          bosses: r.bosses,
          maxCombo: r.maxCombo,
          won: r.won,
          earnedBones: r.earnedBones,
          upgrades: r.upgrades,
          evolutions: r.evolutions,
          createdAt: r.createdAt,
        }));
    },
    /** 查询内存全站排行榜（每位玩家取最高分）。 */
    async queryLeaderboard(mode, dailyKey = null, limit = 20) {
      const bestByUser = new Map();
      for (const r of runs) {
        if (r.mode !== mode) continue;
        if (mode === 'daily' && dailyKey && r.dailyKey !== dailyKey) continue;
        const prev = bestByUser.get(r.userId);
        if (!prev || r.score > prev.score || (r.score === prev.score && r.survivalSec > prev.survivalSec)) {
          bestByUser.set(r.userId, r);
        }
      }
      return [...bestByUser.values()]
        .sort((a, b) => (b.score - a.score) || (b.survivalSec - a.survivalSec))
        .slice(0, limit)
        .map((r, idx) => ({
          rank: idx + 1,
          userId: r.userId,
          displayName: usersById.get(r.userId)?.display_name || '星海骨友',
          characterId: r.characterId,
          score: r.score,
          time: r.survivalSec,
          kills: r.kills,
          level: r.level,
          maxCombo: r.maxCombo,
          won: r.won,
          evolutions: r.evolutions,
          createdAt: r.createdAt,
        }));
    },
    /** 记录内存审计事件。 */
    async recordAudit(evt) { audits.push(evt); },
    /** 关闭内存存储桩。 */
    async close() {},
    audits,
  };

  const cache = {
    /** 返回内存缓存健康状态。 */
    async health() { return 'connected'; },
    /** 读取内存会话缓存。 */
    async getSession(tokenHash) { return kv.get(`sess:${tokenHash}`) || null; },
    /** 写入内存会话缓存。 */
    async setSession(tokenHash, userId) { kv.set(`sess:${tokenHash}`, userId); },
    /** 删除内存会话缓存。 */
    async deleteSession(tokenHash) { kv.delete(`sess:${tokenHash}`); },
    /** 执行内存计数限流。 */
    async checkRateLimit(bucketKey, maxHits = AUTH_RL_MAX) {
      const next = (counters.get(bucketKey) || 0) + 1;
      counters.set(bucketKey, next);
      return next <= maxHits;
    },
    /** 读取内存排行榜缓存。 */
    async getLeaderboard(cacheKey) { return kv.get(`lb:${cacheKey}`) || null; },
    /** 写入内存排行榜缓存。 */
    async setLeaderboard(cacheKey, payload) { kv.set(`lb:${cacheKey}`, structuredClone(payload)); },
    /** 清理内存排行榜缓存。 */
    async invalidateLeaderboard(mode, dailyKey = null) {
      kv.delete(`lb:${mode}:all`);
      if (dailyKey) kv.delete(`lb:daily:${dailyKey}`);
    },
    /** 关闭内存缓存桩。 */
    async close() {},
  };

  return { store, cache };
}

/** 创建处理 /api/tougaigu/* 用户注册、登录、会话、云存档同步、战绩入库与排行榜查询的 HTTP 服务控制器。 */
export function createAccountService({ store, cache, browserOrigin, clock = Date.now }) {
  const isHttps = String(browserOrigin || '').startsWith('https://');
  const cookieName = isHttps ? HTTPS_SID_COOKIE : HTTP_SID_COOKIE;

  /** 从请求头中安全解析唯一会话 Cookie 令牌，拒绝重复同名 Cookie。 */
  function readSessionToken(req) {
    const values = (req.headers.cookie || '')
      .split(';')
      .map((v) => v.trim())
      .filter((v) => v.startsWith(`${cookieName}=`))
      .map((v) => v.slice(cookieName.length + 1));
    return values.length === 1 && SID_TOKEN_RE.test(values[0]) ? values[0] : null;
  }

  /** 向响应写入高安全属性的 HttpOnly 登录会话 Cookie。 */
  function writeSessionCookie(res, token) {
    const attrs = [`${cookieName}=${token}`, 'Path=/', `Max-Age=${SESSION_TTL_SEC}`, 'HttpOnly', 'SameSite=Strict'];
    if (isHttps) attrs.push('Secure');
    res.setHeader('Set-Cookie', attrs.join('; '));
  }

  /** 清除客户端浏览器中的登录会话 Cookie。 */
  function clearSessionCookie(res) {
    const attrs = [`${cookieName}=`, 'Path=/', 'Max-Age=0', 'HttpOnly', 'SameSite=Strict'];
    if (isHttps) attrs.push('Secure');
    res.setHeader('Set-Cookie', attrs.join('; '));
  }

  /** 解析并校验 JSON 请求体。 */
  async function readJsonBody(req) {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) {
      throw new AccountError(415, 'JSON_REQUIRED', '请求必须使用 application/json 格式。');
    }
    const raw = await readRawBody(req);
    try {
      return JSON.parse(raw);
    } catch {
      throw new AccountError(400, 'INVALID_JSON', 'JSON 请求体格式错误。');
    }
  }

  /** 输出禁止缓存的 UTF-8 JSON 响应。 */
  function sendJson(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
  }

  /** 通过 Redis 优先、PostgreSQL 兜底的方式解析当前已登录用户 ID。 */
  async function resolveAuthenticatedUserId(req) {
    const token = readSessionToken(req);
    if (!token) return { token: null, tokenHash: null, userId: null };
    const tokenHash = sha256Hex(token);
    const cachedUserId = await cache.getSession(tokenHash);
    if (cachedUserId) return { token, tokenHash, userId: cachedUserId };
    const dbUserId = await store.findSessionUserId(tokenHash, clock());
    if (dbUserId) {
      await cache.setSession(tokenHash, dbUserId, SESSION_TTL_SEC);
      return { token, tokenHash, userId: dbUserId };
    }
    return { token, tokenHash, userId: null };
  }

  /** 组装公开安全的用户资料对象。 */
  function publicUser(row) {
    return {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }

  /** 提取客户端真实 IP 的不可逆哈希值用于限流与安全审计。 */
  function getClientIpHash(req) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const rawIp = xff || req.headers['x-real-ip'] || req.socket?.remoteAddress || '0.0.0.0';
    return sha256Hex(rawIp);
  }

  return {
    /** 处理所有 /api/tougaigu/* 路由请求。 */
    async handle(req, res, { requestId = randomUUID() } = {}) {
      const origin = req.headers.origin;
      try {
        const rawUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const path = rawUrl.pathname;

        if (origin && origin !== browserOrigin) {
          throw new AccountError(403, 'ORIGIN_DENIED', '拒绝跨站请求来源。');
        }
        if (req.method === 'OPTIONS') {
          if (origin !== browserOrigin) throw new AccountError(403, 'ORIGIN_DENIED', '拒绝跨站预检请求。');
          res.writeHead(204, {
            'Access-Control-Allow-Methods': 'GET, POST',
            'Access-Control-Allow-Headers': 'Content-Type',
          }).end();
          return;
        }
        if (req.method === 'POST' && origin !== browserOrigin) {
          throw new AccountError(403, 'ORIGIN_DENIED', '写操作必须携带同源 Origin。');
        }

        // 1. 数据库与缓存健康探针
        if (req.method === 'GET' && path === `${ACCOUNT_API_PATH}/health`) {
          const [pgState, redisState] = await Promise.all([store.health(), cache.health()]);
          sendJson(res, 200, {
            ok: pgState === 'connected' && (redisState === 'connected' || redisState === 'disabled'),
            postgres: pgState,
            redis: redisState,
          });
          return;
        }

        // 2. 当前会话状态与云端存档拉取
        if (req.method === 'GET' && path === `${ACCOUNT_API_PATH}/auth/me`) {
          const { userId } = await resolveAuthenticatedUserId(req);
          if (!userId) {
            sendJson(res, 200, { authenticated: false });
            return;
          }
          const profileRow = await store.getUserWithProfile(userId);
          if (!profileRow) {
            clearSessionCookie(res);
            sendJson(res, 200, { authenticated: false });
            return;
          }
          const safeSave = validateSave({ version: 1, ...(profileRow.save_json || {}) });
          const recentRuns = await store.listUserRuns(userId, 15);
          sendJson(res, 200, {
            authenticated: true,
            user: publicUser(profileRow),
            save: safeSave,
            revision: Number(profileRow.revision || 1),
            recentRuns,
          });
          return;
        }

        // 3. 用户注册（自动继承当前游客本地进度）
        if (req.method === 'POST' && path === `${ACCOUNT_API_PATH}/auth/register`) {
          const ipHash = getClientIpHash(req);
          if (!(await cache.checkRateLimit(`auth:${ipHash}`))) {
            throw new AccountError(429, 'RATE_LIMITED', '操作过于频繁，请稍后再试。');
          }
          const body = await readJsonBody(req);
          const { username, usernameNorm, displayName, password } = normalizeIdentity(body, true);
          const initialSave = body?.save ? validateSave({ version: 1, ...body.save, serverGrantedBones: 0 }) : createDefaultSave();
          initialSave.serverGrantedBones = 0;
          const passwordHash = await hashPassword(password);
          const userId = randomUUID();
          const created = await store.createUser({
            id: userId,
            username,
            usernameNorm,
            displayName,
            passwordHash,
            initialSave,
          });
          if (!created) {
            await store.recordAudit({ action: 'register', requestId, ipHash, outcome: 'username_taken' });
            throw new AccountError(409, 'USERNAME_TAKEN', '该账号已被注册，请直接登录或换一个账号。');
          }
          const token = randomBytes(32).toString('base64url');
          const tokenHash = sha256Hex(token);
          await store.createSession({
            tokenHash,
            userId,
            expiresAt: clock() + SESSION_TTL_SEC * 1000,
            userAgent: req.headers['user-agent'],
          });
          await cache.setSession(tokenHash, userId, SESSION_TTL_SEC);
          await store.recordAudit({ userId, action: 'register', requestId, ipHash, outcome: 'ok' });
          writeSessionCookie(res, token);
          sendJson(res, 200, {
            authenticated: true,
            user: publicUser(created.user),
            save: created.save,
            revision: created.revision,
            recentRuns: [],
          });
          return;
        }

        // 4. 用户登录（无损高水位合并本地与云端存档）
        if (req.method === 'POST' && path === `${ACCOUNT_API_PATH}/auth/login`) {
          const ipHash = getClientIpHash(req);
          if (!(await cache.checkRateLimit(`auth:${ipHash}`))) {
            throw new AccountError(429, 'RATE_LIMITED', '登录尝试过于频繁，请 1 分钟后再试。');
          }
          const body = await readJsonBody(req);
          const { usernameNorm, password } = normalizeIdentity(body, false);
          const userRow = await store.findUserByUsernameNorm(usernameNorm);
          const valid = userRow ? await verifyPassword(password, userRow.password_hash) : false;
          if (!userRow || !valid) {
            await store.recordAudit({
              userId: userRow?.id || null,
              action: 'login',
              requestId,
              ipHash,
              outcome: 'invalid_credentials',
            });
            throw new AccountError(401, 'INVALID_CREDENTIALS', '账号或密码不正确。');
          }
          const profileRow = await store.getUserWithProfile(userRow.id);
          const cloudSave = validateSave({ version: 1, ...(profileRow?.save_json || {}) });
          const safeClientSave = body?.save && typeof body.save === 'object'
            ? {
              ...body.save,
              serverGrantedBones: Math.min(
                cloudSave.serverGrantedBones || 0,
                Math.max(0, Math.floor(Number(body.save.serverGrantedBones) || 0))
              ),
            }
            : null;
          const mergedSave = safeClientSave ? mergeSaves(cloudSave, safeClientSave) : cloudSave;
          mergedSave.serverGrantedBones = cloudSave.serverGrantedBones || 0;
          const revision = await store.saveProfile(userRow.id, mergedSave, true);

          const token = randomBytes(32).toString('base64url');
          const tokenHash = sha256Hex(token);
          await store.createSession({
            tokenHash,
            userId: userRow.id,
            expiresAt: clock() + SESSION_TTL_SEC * 1000,
            userAgent: req.headers['user-agent'],
          });
          await cache.setSession(tokenHash, userRow.id, SESSION_TTL_SEC);
          await store.recordAudit({ userId: userRow.id, action: 'login', requestId, ipHash, outcome: 'ok' });
          const recentRuns = await store.listUserRuns(userRow.id, 15);
          writeSessionCookie(res, token);
          sendJson(res, 200, {
            authenticated: true,
            user: publicUser(userRow),
            save: mergedSave,
            revision,
            recentRuns,
          });
          return;
        }

        // 5. 退出登录
        if (req.method === 'POST' && path === `${ACCOUNT_API_PATH}/auth/logout`) {
          const { tokenHash, userId } = await resolveAuthenticatedUserId(req);
          if (tokenHash) {
            await Promise.all([store.deleteSession(tokenHash), cache.deleteSession(tokenHash)]);
          }
          if (userId) {
            await store.recordAudit({ userId, action: 'logout', requestId, ipHash: getClientIpHash(req), outcome: 'ok' });
          }
          clearSessionCookie(res);
          sendJson(res, 200, { ok: true, authenticated: false });
          return;
        }

        // 6. 全站排行榜（支持星海突围 / 无尽星潮 / 每日试炼，带 Redis 缓存）
        if (req.method === 'GET' && path === `${ACCOUNT_API_PATH}/leaderboard`) {
          const modeParam = rawUrl.searchParams.get('mode') || 'standard';
          const mode = VALID_MODES.has(modeParam) ? modeParam : 'standard';
          const dailyParam = rawUrl.searchParams.get('dailyKey');
          const dailyKey = mode === 'daily' && dailyParam && DAILY_KEY_RE.test(dailyParam)
            ? dailyParam
            : (mode === 'daily' ? new Date(clock()).toISOString().slice(0, 10) : null);
          const cacheKey = mode === 'daily' ? `daily:${dailyKey}` : `${mode}:all`;
          let entries = await cache.getLeaderboard(cacheKey);
          if (!entries) {
            entries = await store.queryLeaderboard(mode, dailyKey, 20);
            await cache.setLeaderboard(cacheKey, entries, LB_CACHE_TTL_SEC);
          }
          sendJson(res, 200, { mode, dailyKey, entries });
          return;
        }

        // 以下接口要求已登录会话
        const { userId } = await resolveAuthenticatedUserId(req);
        if (!userId) {
          throw new AccountError(401, 'AUTH_REQUIRED', '请先登录星海账号。');
        }

        // 7. 云端存档同步（强化、解锁、自动升级优先级变更实时保存，保护服务端权威骨片发放不被未刷新旧页覆盖）
        if (req.method === 'POST' && path === `${ACCOUNT_API_PATH}/sync`) {
          const body = await readJsonBody(req);
          const profileRow = await store.getUserWithProfile(userId);
          const cleanSave = reconcileServerGrantedSave(profileRow?.save_json, body?.save);
          const revision = await store.saveProfile(userId, cleanSave, false);
          sendJson(res, 200, { ok: true, save: cleanSave, revision });
          return;
        }

        // 8. 完赛战绩幂等入库与排行榜刷新（同步保护服务端权威发放骨片）
        if (req.method === 'POST' && path === `${ACCOUNT_API_PATH}/runs`) {
          const body = await readJsonBody(req);
          const cleanRun = sanitizeRunSubmission(body?.run);
          let cleanSave = null;
          if (body?.save) {
            const profileRow = await store.getUserWithProfile(userId);
            cleanSave = reconcileServerGrantedSave(profileRow?.save_json, body.save);
          }
          const result = await store.recordRun(userId, cleanRun, cleanSave);
          await cache.invalidateLeaderboard(cleanRun.mode, cleanRun.dailyKey);
          sendJson(res, 200, {
            ok: true,
            recorded: result.recorded,
            rank: result.rank,
            revision: result.revision,
            save: cleanSave,
          });
          return;
        }

        // 9. 个人历史云端战绩列表
        if (req.method === 'GET' && path === `${ACCOUNT_API_PATH}/runs`) {
          const limit = Math.max(1, Math.min(50, Number(rawUrl.searchParams.get('limit')) || 20));
          const runs = await store.listUserRuns(userId, limit);
          sendJson(res, 200, { runs });
          return;
        }

        throw new AccountError(404, 'NOT_FOUND', '未找到请求的接口。');
      } catch (err) {
        if (err instanceof AccountError) {
          sendJson(res, err.status, { code: err.code, message: err.publicMessage });
          return;
        }
        console.warn('tougaigu.account.error', requestId, err?.message || 'unknown');
        sendJson(res, 503, { code: 'ACCOUNT_UNAVAILABLE', message: '云端服务暂时繁忙，本地进度已安全保存。' });
      }
    },
    /** 校验当前 HTTP 请求是否携带有效登录会话，供充值下单等受控动作做身份门禁核验。 */
    async getAuthenticatedUserId(req) {
      const { userId } = await resolveAuthenticatedUserId(req);
      return userId || null;
    },
    /** 释放底层数据库与缓存连接。 */
    async close() {
      await Promise.allSettled([store.close(), cache.close()]);
    },
  };
}

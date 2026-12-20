/**
 * 《快乐biubiubiu》同源云账号、PostgreSQL 存档同步、战绩入库与 Redis 排行榜客户端。
 */
const API_BASE = './api/tougaigu';

/**
 * 发起同源 JSON 请求并统一解析响应状态与业务错误消息。
 * @param {string} path 相对 API_BASE 的子路径
 * @param {{method?: string, body?: object}} [options] 请求选项
 * @returns {Promise<object>}
 */
async function requestJson(path, { method = 'GET', body = undefined } = {}) {
  const headers = { Accept: 'application/json' };
  const init = {
    method,
    credentials: 'same-origin',
    headers,
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, init);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error(data?.message || '云端请求失败，请稍后重试。');
    err.status = res.status;
    err.code = data?.code || 'HTTP_ERROR';
    throw err;
  }
  return data || {};
}

/** 拉取当前浏览器会话对应的登录用户、云端存档与最近战绩。 */
export async function fetchAccountSession() {
  return await requestJson('/auth/me');
}

/** 注册新账号并将当前游客本地存档自动绑定入库。 */
export async function registerAccount({ username, displayName, password, save }) {
  return await requestJson('/auth/register', {
    method: 'POST',
    body: { username, displayName, password, save },
  });
}

/** 登录已有账号并在服务端无损合并游客本地进度与云端进度。 */
export async function loginAccount({ username, password, save }) {
  return await requestJson('/auth/login', {
    method: 'POST',
    body: { username, password, save },
  });
}

/** 退出当前云端会话并清理服务端 Redis/PostgreSQL 令牌。 */
export async function logoutAccount() {
  return await requestJson('/auth/logout', { method: 'POST', body: {} });
}

/** 将最新本地存档（含工坊强化、角色唤醒与自动升级优先级）同步至 PostgreSQL。 */
export async function syncCloudSave(save) {
  return await requestJson('/sync', {
    method: 'POST',
    body: { save },
  });
}

/** 幂等上报单局完赛战绩至 PostgreSQL 并刷新模式排行榜名次。 */
export async function submitCloudRun(run, save) {
  return await requestJson('/runs', {
    method: 'POST',
    body: { run, save },
  });
}

/** 拉取当前登录用户在 PostgreSQL 中的历史战绩记录。 */
export async function fetchMyCloudRuns(limit = 20) {
  return await requestJson(`/runs?limit=${encodeURIComponent(limit)}`);
}

/** 拉取指定模式的全站前 20 名排行榜数据。 */
export async function fetchLeaderboard(mode = 'standard', dailyKey = '') {
  const qs = new URLSearchParams({ mode });
  if (mode === 'daily' && dailyKey) qs.set('dailyKey', dailyKey);
  return await requestJson(`/leaderboard?${qs.toString()}`);
}

# prod-42 生产部署手册（2026-12-13 起）

> 本文件是三个游戏当前的**唯一部署依据**，取代此前 `olmi.cn` / 122 服务器的历史架构说明。
> 不含任何私钥、APIv3 密钥、数据库口令或会话密钥明文；这些值只存在于服务器 `600` 权限的环境文件中。
> 三站各自的项目内另有一份本项目专属章节：`bomberman/DEPLOYMENT-PROD42.md`、`open-zoo/DEPLOYMENT-PROD42.md`。

---

## 1. 主机、域名与入口

| 项 | 值 |
|---|---|
| 主机 | `42.192.97.25` / `VM-0-13-debian` / Debian 13.8 / nginx 1.26.3 / PostgreSQL 18 / Redis 8 |
| SSH | `ssh -o IdentitiesOnly=yes -i ~/.ssh/tencent42_192_97_25_ed25519 root@9mew.olmi.cn` |
| 域名 | `biu.tougaigu.cn`、`boom.tougaigu.cn`、`zoo.tougaigu.cn`，三条 A 记录指向 42 |
| 路径 | 各自根路径 `/`，三个独立 server block；**不反代旧官网、不使用子路径前缀** |
| Node | `/opt/aifou-runtime/node22/bin/node` |
| 代码根 | `/opt/olmi42/{tougaigu,bomberman,zoo,sidecar}`（`root:root`，`chmod -R a-w`） |

| 游戏 | 公网入口 | 静态根 | 服务 unit | 端口 | 回调 |
|---|---|---|---|---|---|
| 快乐biubiubiu | `https://biu.tougaigu.cn/` | `/opt/olmi42/tougaigu` | `olmi42-tougaigu-pay.service` | `8129` | `https://biu.tougaigu.cn/api/payments/tougaigu/wechat-notify` |
| 星火传说：爆破旷野 | `https://boom.tougaigu.cn/` | `/opt/olmi42/bomberman/public` | `olmi42-bomberman.service` | `3080` | `https://boom.tougaigu.cn/api/pay/wechat/notify` |
| 万物生灵 | `https://zoo.tougaigu.cn/` | `/opt/olmi42/zoo/public` | `olmi42-zoo.service` | `3090` | `https://zoo.tougaigu.cn/api/payments/wechat/notify` |

三个 Node 服务只监听 `127.0.0.1`；服务端 bundle 后不再托管静态资源，静态文件全部由 nginx 直接服务，`/api/` 与 `/ws` 反代。

122 保留旧版路径兼容入口。`tougaigu.cn/bomberman/`、`/open-zoo/`、`/tougaigu/` 通过 308 跳转到 `boom`、`zoo`、`biu` 三个 42 独立域名根路径，并保留查询串。旧路径不恢复 122 上的游戏服务、数据库或支付进程。

本项目（tougaigu）要点：
- `payment-config.json` 的 `apiOrigin` 为 `https://biu.tougaigu.cn`，与 `TOUGAIGU_PAY_WEB_ORIGIN` / `TOUGAIGU_PAY_PUBLIC_ORIGIN` 同源；nginx 在同一 origin 下将 `/api/payments/tougaigu/` 与 `/api/tougaigu/` 反代到 `8129`，因此无需跨域白名单。
- 支付与用户数据侧车源码在本仓库 `payments/`（含微信支付账本与 PostgreSQL 18 + Redis 8 用户账号、云存档、战绩记录与全站排行榜接口 `/api/tougaigu/*`）；生产发布物是 `dist/` 的静态产物 + 单个内联依赖 bundled `sidecar/index.mjs`。
- 前端 `commerce-ui.js` 与 `game-shell.css` 由 nginx 标为 `no-cache`，保证支付入口修复即时生效。

## 2. nginx 配置（只新增，不覆盖现有门户 vhost）

| 文件 | 作用 |
|---|---|
| `/etc/nginx/sites-available/olmi42-games.conf` | HTTP 301 + 三个 443 server block；软链到 `sites-enabled/olmi42-games.conf` |
| `/etc/nginx/conf.d/40-olmi42-games.conf` | `map $http_upgrade $olmi42_ws_upgrade`、`limit_req_zone olmi42_pay_limit` |
| `/etc/nginx/snippets/olmi42-proxy.conf` | 反代通用头、Upgrade/Connection、超时与 buffering 设置 |

要点：
- `biu` 的 `^~ /api/payments/tougaigu/` 带 `limit_req`（10r/s，burst=30）、`proxy_set_header Connection ""`、`proxy_hide_header` 去重复安全头；其余 `/api/` 走通用反代片段。
- `zoo` 另加 `^~ /shared/ { root /opt/olmi42/zoo; }`，因为前端使用根相对 `/shared/` 引用共享 ES 模块。
- 精确 location（`payment-config.json`、`commerce-ui.js`、`game-shell.css`、`sw.js`）与 HTML 设 `Cache-Control: no-cache`；其它静态资源设长缓存并保留全部 CSP 安全头。
- 42 节点启用 `tcp_bbr + fq`（`/etc/sysctl.d/95-olmi42-network-bbr.conf`）与 Nginx `brotli_static` / `gzip_static` 预压缩直出；构建阶段为 `>=256B` 的静态资源同步生成 `.br`（Brotli-11）与 `.gz`（Gzip-9）伴生文件。
- 任何变更必须先 `nginx -t` 再 `systemctl reload nginx`；reload 后等待 1–2 秒再断言，避免旧 worker 竞态造成假 404/502。

## 3. systemd 与权限

unit 模板：`User`/`Group` 为各自账号、`EnvironmentFile=/etc/olmi42/<app>.env`、`NoNewPrivileges=true`、`ProtectSystem=strict`、`ProtectHome=true`、`PrivateTmp=true`、`UMask=0077`、`ReadWritePaths=/var/lib/olmi42/<app>`（bomberman 额外含 `/opt/olmi42/data`）。

账号：`olmi42_pay`、`olmi42_bomber`、`olmi42_zoo`、`r-olmi42`（Redis）。

| 路径 | 权限 |
|---|---|
| `/etc/olmi42`、`/etc/olmi42/materials`、`/var/lib/olmi42` | `root:root 711`（可穿越、不可列举） |
| `/etc/olmi42/materials/<app>`、`/var/lib/olmi42/<app>` | 服务账号 `700`，材料文件 `600` |
| `/etc/olmi42/{sidecar,bomberman,zoo}.env` | `root:root 600`（systemd 以 root 读取后注入） |
| `/opt/olmi42` | `root:root` 只读；**例外** `/opt/olmi42/data` 为 `olmi42_bomber:700` |
| `/etc/nginx/ssl/olmi42-games/*` | `root:root 600` |

**关键约束**：三个父目录若为 `700`，服务账号会 EACCES，表现为 sidecar 反复重启、zoo `materialsReady=false`、bomberman 商户资料校验失败。必须以 `711` 开放 traverse，而不是放宽私有子目录。

## 4. 账本与数据

| 组件 | 配置 |
|---|---|
| PostgreSQL 18 | `tougaigu42`（5 表：`tg_users`/`tg_profiles`/`tg_runs`/`tg_sessions`/`tg_audit_events` / `olmi42_tougaigu`）、`bomberman42`（12 表 / `olmi42_bomber`）、`open_zoo42`（220 表 / `olmi42_zoo`），均 `REVOKE CONNECT ... FROM PUBLIC` |
| Redis 8 | `portal-redis@olmi42.service`，`127.0.0.1:16392`，`appendonly yes`、`noeviction`、`databases 4`；库 `0`=bomberman，`1`=zoo，`2`=tougaigu（前缀 `tg42:`，用于会话缓存、鉴权频控与排行榜缓存） |
| 本项目侧车 | 支付账本 SQLite `/var/lib/olmi42/tougaigu-pay/orders.sqlite`；用户账号、云存档与战绩接入 PostgreSQL `tougaigu42` + Redis DB `2` |

迁移方式：`pg_dump -Fc` → `pg_restore --no-owner --no-privileges`；SQLite 账本直接复制。bomberman 设 `AUTO_MIGRATE=false`（见其项目手册）。

## 5. 零明文生产构建与发布

基于已核验的 `main`，执行 `npm ci` 和 `npm --prefix payments ci` 后运行 `npm run build:prod42`。 [构建脚本](../scripts/build-prod42.mjs) 使用本仓锁文件核对 esbuild 版本。`PROD42_OUT_DIR` 指向本次专用空目录，未设置时脚本创建私有临时目录。只交付输出中的 `artifacts/tougaigu/` 与 `artifacts/sidecar/`。构建不执行上传。按 [逐文件校验脚本](../scripts/verify-manifest.py) 核对两个目录和各自的 SHA-256 清单。

1. **静态前端**使用 esbuild 的 `--bundle --splitting --tree-shaking=true --minify --format=esm --target=es2022 --platform=browser`。以两款游戏和商城为入口，共享分块使用内容哈希。按每个 HTML 的实际依赖重建预加载，商城保持按需加载。`dist/` 是可读源码，不能直接发布。HTML 去注释压缩，CSS 批量压缩。
2. **Node 服务端**：`--bundle --minify --format=esm --target=node22 --platform=node --legal-comments=none`；ESM bundle 需注入
   `--banner:js=import{createRequire as __olmiRequire}from"node:module";const require=__olmiRequire(import.meta.url);`
   以兼容第三方 CommonJS 内部动态 `require`。脚本将实际内联依赖逐项与锁文件核对，随包交付 `licenses/inventory.json` 和每个组件的许可正文，缺失或未识别时构建失败。bomberman 的 `dist/server/index.js` 必须二次 bundle 内联 `pg` / `ioredis`。
3. **域名改写**：`payment-config.json` 的 `apiOrigin`、zoo 首页 OG 图片绝对地址在**构建阶段**改写，不动本地源码与既有测试。
4. **产物门禁**：零 `.map`、零 `._*` / `_*` 元数据、零空文件、零 `/**` 与 `<!--` 明文注释；字符串内的 `//` 仅作 warning。
5. **打包时只包含清单内的常规文件**，排除 macOS 扩展属性和元数据。对本地目录、tar 包和远端暂存目录逐文件比对 SHA-256。只对本次制品设置 `root:root` 和只读权限，目录使用 `0555`，文件使用 `0444`。保留其他游戏和数据目录的属主与权限。
6. **切换前核对运行目录和历史 `releases/`**。若侧车清单无变化，仅在同一文件系统内加锁，复核线上原版本后用 `mv --exchange --no-copy -T` 交换本次静态目录与 `tougaigu`。验证三份 HTML、压缩资源、同源健康检查、登录状态查询与排行榜，运行 `python scripts/browser-release.py --url https://biu.tougaigu.cn/`。若验收失败，确认运行目录仍为本次版本后可原子换回。通过验收后确认没有活动引用，删除换出的旧目录和暂存文件，保留提交、校验值与正式回执。

**每次推送前先逐文件对比本地与线上，有真实差异才部署**；不做真实收付款/退款测试。

## 6. TLS 与证书续期

- 多 SAN 证书（Let's Encrypt，ECC）：`/etc/nginx/ssl/olmi42-games/{fullchain.pem,privkey.pem}`，`CN=biu.tougaigu.cn`，SAN 含 `boom` / `zoo`，有效期 2026-12-13 → 2027-03-13。
- 西部数码 DNS API 的 IP 白名单已同时放行 `122.51.2.136` 与 `42.192.97.25`（2026-12-13 验证：42 出口 `dnsrec.list` 返回 `code:200`，且能完成 `_acme-challenge.biu.tougaigu.cn` TXT 的 add/remove 并清理探针记录）。因此 **DNS-01 签发/续期已收敛到 42 本地，不再依赖 122 推送**。
- 42 侧组件：`/usr/share/acme.sh/`（v3.1.1，含 `dnsapi/dns_west_cn.sh`）、ACME config home `/etc/acme/games.tougaigu.cn`（复用原 Let's Encrypt 账户与 `SAVED_WEST_Username` / `SAVED_WEST_Key`，`root 700`、私钥 `600`）。
- `olmi42-games-cert-renew.timer`（每日 03:35，`RandomizedDelaySec=15m`）触发 oneshot `/usr/local/sbin/olmi42-games-cert-renew.sh`：先 `acme.sh --cron --home /usr/share/acme.sh --config-home /etc/acme/games.tougaigu.cn`，仅当证书哈希变化（`stamp` 为 `/var/lib/olmi42-games-cert.sha256`）才校验证书/私钥公钥匹配与 SAN 含 `boom` / `zoo`，安装到 `/etc/nginx/ssl/olmi42-games/`（`600`），`nginx -t` 后 reload。下次续期窗口约 2027-02-10。
- unit 的 `ProtectSystem=strict` + `PrivateTmp=true` 下，`ReadWritePaths` 必须包含 `/etc/acme/games.tougaigu.cn`、`/etc/nginx/ssl/olmi42-games`、`/var/lib`、`/var/log` **和 `/run`**；缺 `/run` 会导致 `nginx -t` 报 `open() "/run/nginx.pid" failed (30: Read-only file system)`。
- 122 侧 `olmi42-games-cert-renew.timer` 已停用，脚本、ACME config home 与 `from=122.51.2.136` 的 forced-command 密钥仅作冷备回滚保留；42 的 `/usr/local/sbin/olmi42-install-games-cert.sh` 同样保留不启用。
- **强制续期演练（2026-12-13）**：执行 `acme.sh --cron --force --home /usr/share/acme.sh --config-home /etc/acme/games.tougaigu.cn` 成功完成 Let's Encrypt DNS-01 全链路签发（含 TXT 挑战、finalize、下载证书），退出码 0。新证书 serial `06C38711AD25ED9FF978A30919673BEF5A24`，有效期 2026-12-13 → 2027-03-13 13:02 UTC，SHA-256 指纹 `3C:2F:BB:BD:B2:DC:95:36:88:92:73:4A:14:13:98:54:A8:D8:C1:F8:25:84:75:C7:89:FB:02:2C:07:57:DA:B2`，三 SAN 完整，证书/私钥公钥匹配。已由续期脚本安装到 nginx，三个域名公网 TLS 握手均呈现新证书。旧证书备份于 `/etc/nginx/ssl/olmi42-games/.backup-20261213T140027Z/`（含 ACME 目录快照）。演练后 `verify_olmi42.sh` 25/25、三视口冒烟 9/9 PASS。

## 7. 只读验收清单

1. HTTP → HTTPS 301；HTTPS 首页 200；TLS SNI 证书 subject/SAN/有效期。
2. 静态资源：`/payment-config.json`、`/commerce-ui.js`、`/js/main.js`、`/css/style.css`、`/shared/biomes.js`、`/icons/og-cover.png`。
3. 本机 health：`boom` 的 `wechatPayReady=true` 与 PG/Redis connected；`zoo` 的 `wechatPay.enabled=true` / `materialsReady=true`。
4. sidecar：正确 Origin 的 `POST /api/payments/tougaigu/session` → `ready:true, session:true`；异源 → `403 ORIGIN_DENIED`；带会话 `GET /orders` → 200。
5. 未签名回调：biu → `400 WX_SIGNATURE`；boom / zoo → `401`（**验签通过后才可核销账本**）。
6. 三视口 Chromium（1280×800 / 390×844 / 320×640）：`pageerror` 为零、HTTP ≥400 为零、按钮无溢出、body 无横向滚动；`wait_until="load"`，不要用 `networkidle`（与支付轮询冲突）。
7. 逐文件哈希复核：构建产物的 `<label>.hashes.json` 与远端目录一致。

脚本：`/Users/boris/WorkSpace/olmi-payments/scripts/verify_olmi42.sh`（本机只读，25 项）。2026-12-13 结果 **25/25 PASS**、三视口 **9/9 PASS**。

## 8. 故障速查

| 症状 | 根因 | 修复 |
|---|---|---|
| `tougaigu.pay.start: 无法加载私有支付配置或账本` / zoo `materialsReady=false` | `/etc/olmi42` 等父目录 `700`，服务账号无 traverse | 父目录改 `root:root 711`，私有子目录保持 `700` |
| `Dynamic require of "events" is not supported` | ESM bundle 内第三方 CommonJS 动态 `require` | 注入 `createRequire` banner |
| bomberman `PostgreSQL 初始化失败` 且 `wechatPayReady=false` | 产物保留 `import("pg")`，或 bundle 后 `../sql/schema.sql` 缺失使 `pgConnected` 被重置 | 二次 bundle 内联依赖 + `AUTO_MIGRATE=false` |
| 请求 `/undefined/api/...` | `net-client.js` 的 `this.httpBase` 从未赋值 | constructor 补 `this.httpBase = API_BASE` |
| 窄屏横向溢出 | bomberman `#hud-location` 撑宽顶栏；zoo `.keeper-control-bar` 固有宽 370 > 320 | 各自媒体查询约束容器并允许收缩/换行 |
| reload 后短暂旧行为 | 旧 nginx worker 竞态 | reload 后等待 1–2 秒再断言 |
| 证书续期脚本 `mktemp ... Read-only file system` | `ProtectSystem=strict` 使 `/tmp` 只读 | unit 增加 `PrivateTmp=true` |
| 42 本地续期 `open() "/run/nginx.pid" failed (30: Read-only file system)` | `ProtectSystem=strict` 下 `/run` 只读，`nginx -t` 无法写 pid | unit 的 `ReadWritePaths` 增加 `/run` |
| 122 推送式续期仍为唯一链路 | 早期西部数码 API 白名单仅允许 122 | 白名单放行 42 后，acme.sh / config home / timer 迁到 42；122 timer 停用留作冷备 |

完整排障记录见 `/Users/boris/WorkSpace/olmi-payments/references/troubleshooting.md`（第 9–15 条）。

## 9. 122 历史环境清理结果（归档）

122 已停用并删除三个游戏 unit 与两个备份 unit、移除 `olmi.cn` 上 11 个游戏 location、删除 `olmi-games-ws.conf` / `tougaigu-pay-limit.conf` 与历史 `.bak*` 配置、删除代码/状态/材料/备份目录、PG 库与角色、Redis `bomber:*` / `openzoo:*` 键及三个服务账号。保留官网、其它业务、证书与 ACME 续期链路；`music.olmi.cn` 页脚与 JSON-LD `sameAs` 已改指三个新域名并同步 `SHA256SUMS`。三个旧路径 `/tougaigu/`、`/bomberman/`、`/open-zoo/` 现均返回 404。

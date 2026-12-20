# 《快乐biubiubiu》微信支付 Native 与云端账号服务

游戏页面继续从 `dist` 交付。`dist/payment-config.json` 中 `apiOrigin` 默认是 `null`，此时商城显示扫码支付暂不可用，免费补给、道具兑换和游戏进度仍可使用。支付侧车只提供微信 Native。原网页虚拟支付、自行确认和银行汇款入口已移除。旧订单留在原浏览器的商城存档，订单页标记付款未经核验，旧订单金额不计入新版核销回馈。

## 本机预检和运行

使用 Node.js 22.13 或更高版本，从 `payments` 目录运行以下命令。

```bash
npm ci --ignore-scripts
npm test
npm run check:materials
npm run start:local
```

后两条读取受 Git 忽略、属主权限为 `0600` 的 `.env.local`。现有本机配置直接引用公司原证书目录中的商户证书、商户签名私钥、微信支付公钥和 APIv3 文件。本机启动强制关闭收费。预检校验文件权限、商户证书有效期、证书与私钥匹配及 AES 密钥长度。预检和启动均无出站请求。正式服务可由部署进程注入相同环境变量，再用 `npm start` 启动。

环境字段如下。

| 字段 | 用途 |
| --- | --- |
| `TOUGAIGU_PAY_WEB_ORIGIN` | 游戏站的准确 HTTPS Origin，当前部署使用 `https://olmi.cn`（游戏页在 `/tougaigu/`）。 |
| `TOUGAIGU_PAY_PUBLIC_ORIGIN` | 支付 API 的 HTTPS Origin。当前同站反代使用 `https://olmi.cn`；也可配为已具备 DNS 与证书的同站子域。 |
| `TOUGAIGU_PAY_OPEN` | 默认关闭。设置 `1` 才允许新单和新会话。关停后既有会话仍可查单和完成交付。 |
| `TOUGAIGU_PAY_DB_FILE` | 独立本地 SQLite 文件的绝对路径。父目录归运行用户所有，权限 `0700`，文件及日志受同一运维保护。 |
| `TOUGAIGU_PAY_PORT` | 本机反代端口，默认 `8129`。服务只绑定环回地址。 |
| `TOUGAIGU_WXPAY_MCHID`、`TOUGAIGU_WXPAY_APPID` | 对应游戏 Native 交易的实际商户号和已绑定 AppID。 |
| `TOUGAIGU_WXPAY_MCH_CERT_FILE`、`TOUGAIGU_WXPAY_MCH_KEY_FILE` | 商户 API 证书及其 RSA 私钥的绝对路径。签名序列号从证书读取。 |
| `TOUGAIGU_WXPAY_PUBLIC_KEY_ID`、`TOUGAIGU_WXPAY_PUBLIC_KEY_FILE` | 微信支付公钥 ID 和公钥文件绝对路径。用于响应和通知验签。 |
| `TOUGAIGU_WXPAY_API_V3_FILE` | 含 32 字节 APIv3 密钥的私有文件绝对路径。用于解密支付通知。 |
| `TOUGAIGU_WXPAY_PLATFORM_CERT_FILE` | 可选且已核验的微信平台证书文件，用于公钥灰度期的匹配序列号验签。 |
| `TOUGAIGU_POSTGRES_URL` | 用户账号、云端存档与战绩记录使用的 PostgreSQL 18 独立最小权限连接串（生产库 `tougaigu42`，角色 `olmi42_tougaigu`）。 |
| `TOUGAIGU_REDIS_URL`、`TOUGAIGU_REDIS_PREFIX` | 会话令牌缓存、登录/注册频控与排行榜缓存使用的 Redis 8 连接串（生产 `127.0.0.1:16392/2`，前缀 `tg42:`）。 |

## 用户账号、云端存档与战绩排行接口（`/api/tougaigu/*`）

在保留原有 `/api/payments/tougaigu/*` 微信 Native 支付与 SQLite 账本完全不变的前提下，侧车通过同源 `/api/tougaigu/` 提供用户系统与数据持久化（会话采用 `__Host-tougaigu-sid`、`HttpOnly`、`Secure`、`SameSite=Strict`、30 天有效期，密码采用 `scrypt` 哈希，审计表不记录口令或会话明文）：

- `GET /api/tougaigu/health`：返回 PostgreSQL 与 Redis 实时连通状态。
- `GET /api/tougaigu/auth/me`：读取当前登录用户、云端存档与最近 20 条战绩。
- `POST /api/tougaigu/auth/register`、`POST /api/tougaigu/auth/login`、`POST /api/tougaigu/auth/logout`：注册、登录（无损高水位合并游客本地存档与云端进度）及登出。
- `POST /api/tougaigu/sync`：同步角色唤醒、骨骼工坊强化、成就与静默自动升级优先级至 `tg_profiles`；服务端通过 `reconcileServerGrantedSave` 对齐 `serverGrantedBones` 权威充值水位，防止未刷新的旧标签页覆盖服务端发放骨片并禁止客户端伪造发放水位。
- `POST /api/tougaigu/runs`、`GET /api/tougaigu/runs`：按 `(user_id, client_run_id)` 幂等记录完赛战绩至 `tg_runs`（同步执行 `serverGrantedBones` 权威水位对账并返回最新 `save`），并返回当前模式全站名次。
- `GET /api/tougaigu/leaderboard?mode=standard|endless|daily`：查询各模式全站前 20 名排行榜（Redis 短时缓存，新战绩提交后即时失效刷新）。
- 游客模式与充值门禁：游戏默认免登录以游客本地存档畅玩（含战斗、静默自动升级、工坊、档案、查看排行榜与免费签到）；仅当用户主动点击「登录 / 注册」或发起真实微信支付充值（`POST /api/payments/tougaigu/orders`，后端在启用 `accountService` 时校验登录态，未登录返回 `401 ACCOUNT_AUTH_REQUIRED`）时才要求登录星海账号。

## 站点接入

游戏站部署在自有服务器 `https://biu.tougaigu.cn/`（nginx 静态目录 `/opt/olmi42/tougaigu`），同站反代 `/api/payments/tougaigu/` 与 `/api/tougaigu/` 到仅绑定 `127.0.0.1:8129` 的侧车 `olmi42-tougaigu-pay.service`。不再使用 GitHub Pages 部署。反代必须保留真实请求方法、Origin、微信签名头及原始回调请求体，对支付与账号路径关闭缓存，按入口施加速率保护。支付成功通知地址为 `https://biu.tougaigu.cn/api/payments/tougaigu/wechat-notify`。稳定私有磁盘上的 SQLite 账本和 WAL 属于支付记录，备份使用 SQLite 一致快照；用户系统与战绩排行写入同机隔离的 PostgreSQL 18（`tougaigu42`）与 Redis 8（DB `2`）。

核对站点资格、可用的 Native 产品、商户与 AppID 及回调的实际 HTTPS 路径后，才能将地址写入公开的 `dist/payment-config.json`。文件中只有 `apiOrigin`，不放证书、私钥、凭据、对公收款资料或私有接口。页面与侧车均验证目标站点。服务端通过 `Secure`、`HttpOnly`、`SameSite=Strict` 的 host-only Cookie 隔离浏览器订单，二维码和订单状态只发给所属会话。

## 订单、核销和存档

后端从同一商品目录读取整数分价格和商品权益，先在 SQLite 保留原商户订单号及幂等键，再向微信预下单。只有通过微信验签的下单返回值进入标准二维码编码。返回未知时按原请求和原商户单号查证。每个浏览器只允许一笔未结束或待交付订单。过期订单关单失联时持久保留尝试时间，至少间隔 60 秒。只有新签名查单仍明确为未支付才允许同一原单再次关单。查证已关后直接释放待办位置。

支付成功通知先验签后解密。通知与主动查单都比对商户、AppID、商户单号、商品凭据、Native 类型、CNY 总金额及唯一微信交易号。微信单上有优惠时另存核实的用户实付金额。商品交付及商城累计核销订单金额按原订单总额。通知收据只存请求摘要及必要交易字段，回执和付款状态在同一个 SQLite 事务提交。

两款游戏共用浏览器内的独立付款账本。浏览器从服务端重新读取已核销回执，在同源互斥锁内以 IndexedDB 严格持久化事务原子保存单号、回执和累计权益，事务完成且余额投影可读后才确认交付。普通游戏和免费商城保存自己的净增减，不会覆盖付款账本。支持的浏览器首次加载时可离线重建余额投影，关闭标签页后可在原浏览器订单页继续。不同设备、无痕窗口、已清除站点 Cookie 或已清除已发货存档的自动恢复超出本版本地存档范围。

## 依据

- [微信支付 Native 下单](https://pay.wechatpay.cn/doc/v3/merchant/4012791877)
- [微信支付商户单号查单](https://pay.wechatpay.cn/doc/v3/merchant/4012791880)
- [支付成功通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791882)
- [微信支付公钥验签](https://pay.wechatpay.cn/doc/v3/merchant/4013053249)

# 两次接入的项目对应与证据

记录日期：2026-11-28，Asia/Shanghai。下面是历史状态，继续任务时重新核对，不据此直接启用或改动生产。会话只作为事实来源，不继承历史发布、凭据变更、HTTP 上传或提交推送授权。

## 项目对应表

| 项目 | AllinHub | 傲赢AI梦工厂 / Toonflow |
| --- | --- | --- |
| 本地仓库 | `E:/raw_code/new-api` | `E:/raw_code/Toonflow-app` |
| 网站 | `https://allinhub.allin365.com.cn/` | `https://allindream.allin365.com.cn/` |
| 独立 APPID | `2021007127688008` | `2021007127639066` |
| 密钥环境变量 | `ALIPAY_PRIVATE_KEY_FILE` / `ALIPAY_PUBLIC_KEY_FILE` | `ALIPAY_PRIVATE_KEY_PATH` / `ALIPAY_PUBLIC_KEY_PATH` |
| 支付通知 | `/api/user/alipay/notify` | `/api/payments/alipay/notify` |
| 本地密钥线索 | 用户配置目录 `allinhub/alipay/<appid>`，项目 `pay-rsa/alipay` | 项目 `data/payments/alipay`，应受 Git 忽略 |
| 远程密钥线索 | `/opt/allinhub/pay-rsa/alipay/` | 独立数据目录 `/www/allindreamData/payments/alipay/` |
| 远程服务线索 | 服务用户 `allinhub` | 项目 `/www/wwwroot/allindream`；用户 `www`；Bun `/opt/allindreamBun/bin/bun` |
| env 线索 | 以实际服务启动方式重新核对 | 项目 `.env` 是 `/etc/allindream/` 下真实文件的符号链接；先以 `realpath` 核实，不猜文件名 |
| 最后应用状态 | 已上线，产品和签名配置完成 | 2026-11-28 已上线，APPID 已核对 |
| 最后运行状态 | 已部署、重启 | 8 项变量齐全，本地与远程 `ALIPAY_ENABLED=true`；Supervisor `allindream:allindream_00` 已单独重启成功，运行用户 `www` |
| 最高验证层级 | 1 元真实付款、通知/查单验签、一次入账核对完成 | 本笔 1 元已实付，通知/查单及一次入账核对完成；支付回跳路由仍待修复 |

路径是项目历史线索，不是其他机器/项目的默认值。完整 env、商户 PID、账号密码、面板地址/安全路径、私钥正文及真实交易号未收录。

AllinHub 新渠道名 `alipay_direct`；原 Epay 的 `alipay` 与 CNYEPay 为其他协议，不能只替换 URL 或把官方密钥填入其他渠道。本次关闭 CNYEPay 新单入口但保留历史通知/查单，是该项目当时的业务决定，不是本 Skill 通用默认。

## 来源与验证顺序

### 对接 CNYEPay 支付网关

来源：[对接 CNYEPay 支付网关](codex://threads/01a1cec1-0f3c-70d2-96a6-55747b327126)。已分页遍历全部 70 轮，最新支付宝网页操作轮完整；最早大型编码轮仍有不影响本文网页经验的旧 item。

- 轮 `01a21ff3-0646-71b1-8e96-01869e0afe3d`：商家产品、限额提示、开放平台基础信息阻塞。
- 轮 `01a21ff5-251f-7781-bd51-9bef7529d6b6`、`01a21ff6-93ad-7a20-848a-f5d7050c30df`、`01a21ff7-6c70-7ad0-8ad1-3f0e971455f0`：开发设置、独立密钥、上传验证、下载支付宝公钥。
- 轮 `01a2200f-1b50-7d62-b68d-10cfc853254e`：宝塔恢复登录后部署、只读查询和响应验签。
- 轮 `01a22019-b953-7b40-ba1e-d49f985de3ae`：1 元实付订单及一次入账核对。
- 原项目 `docs/alipay-direct.md`：配置/实现；`docs/allinhub-release-20261128-alipay.md`：后续上线及真实验收。上线报告的新结果优先于实现文档中的旧“尚未部署”。

这段会话从第三方网关排障发展为支付宝官方直连，不能因标题仍为 CNYEPay 而把所有后期操作都归为 CNYEPay。该段的支付宝应用当时已经上线；“审核中继续做”的实证来自下一段。

### 规划支付宝支付接入方案

来源：[规划支付宝支付接入方案](codex://threads/01a216a8-cdb8-71f1-83c5-fefe21387200)。初次整理时已遍历当时全部 10 轮，关键长轮的 203 项记录已读完；后续事实见下面的日期记录。

- 轮 `01a21fff-3136-7de0-be44-3584c93cd2c1`：为新网站创建独立应用，不改 AllinHub；宝塔可替代 SSH 继续部署准备。
- 轮 `01a2200c-6bda-7b00-b83f-4e27d7233056`：打开并填好公钥页面，用户完成确认/认证。
- 轮 `01a2200e-d744-7283-9eea-1caf5501d501`：公钥、提交审核、8变量、服务账号权限、env备份、通知路由、只读查单、PEM空白处理；结果仍为「应用未上线」，开关关闭、未重启。
- 轮 `01a22020-8dd4-72d1-981f-25b5c1c9ec42`：两处密钥读取 `.trim()` 修复以 `f34ad97` 推送 main；不能推断服务器已部署此提交。
- 原项目 `docs/alipay.md`、`apps/server/src/utils/payments/alipay.ts`：变量/路径/SDK 与读取兼容实现。

### 梦工厂上线后核验：2026-11-28

来源为同一「规划支付宝支付接入方案」会话本轮的应用状态页面、宝塔终端/Supervisor、官方 SDK 查询响应及公网接口、业务收费页和官方收银台观测；以下结果更新上面的审核期间历史状态。

- 应用 `2021007127639066` 已上线；8 项变量齐全，本地和远程开关均启用，`www` 用户运行的 `allindream:allindream_00` 单独重启成功。旧记录的 env 目标文件名有误，已移除；应核对 `.env` 的 `realpath` 和实际加载方式。
- **只读通信**：正式 `alipay.trade.query` 对不存在订单返回 `40004 / ACQ.TRADE_NOT_EXIST`，SDK 响应验签通过。这证明该次官方请求及响应链可用，不是付款记录。
- **接口边界**：公网 pricing 返回 `code=200`、`alipayEnabled=true`；非法通知表单返回 HTTP 400；未登录创建支付返回 HTTP 401。非法通知拒绝不能证明真实通知已验签入账。
- **历史 50 元单已取消**：最初从最低公开充值包进入 50 元收银台；用户随后明确只支付 1 元，50 元单已通过平台正式取消流程显示 `cancelled`。官方签名查单为 `40004 / ACQ.TRADE_NOT_EXIST`，表示尚无支付宝交易，不能写成 `TRADE_CLOSED`。1 元付款后复核，该 50 元单仍为 `cancelled`、`paymentReference=null`；取消前按该单 reference 查询 `billingLots` 与 `billingLedger` 均为空。
- **本次 1 元订单的授权边界**：公开 SKU 只有 50/200/500 元。本轮在用户明确 1 元金额和授权宝塔运维范围内，为当前正常用户创建独立真实待付订单；先核对用户、原单取消、限单和固定新 UUID，在 `IMMEDIATE` 事务中经统一 file 入口独占保存 `db.serialize` 一致快照，然后仅插入金额 100 分、`benefits={months:0,credit:100}`、`pending` 的订单。未改余额、流水、会员或公共 SKU，也未新增测试模块或接口。这是当次授权的一次性业务操作，不是允许任意写数据库的默认步骤；不保留 CLI 脚本、真实订单号或凭据。
- **收银台与付款前基线**：在平台「我的订单」点击「继续支付」，经正式 create 流程进入 `excashier.alipay.com`，已亲验显示 `1.00` 元且二维码加载完成。初次收银台提示付款人与收款人不能相同，随后由用户完成付款；未修改商户配置规避提示。付款前已有个人会员和 2,300 积分，不能视为本单到账。
- **正式付款查单**：2026-11-28，官方 SDK `alipay.trade.query` 使用 `validateSign:true` 成功，`code=10000`、`tradeStatus=TRADE_SUCCESS`、`totalAmount=1.00`，`sendPayDate` 为当日 11:51:21（Asia/Shanghai）；完整商户订单号、支付宝交易号与平台记录一致，本文不保存真实号码。
- **一次入账核对**：数据库只读显示订单 `amount=100`（分）、`status=confirmed`、`paymentProvider=alipay`、`admin=null`，`confirmedAt=2026-11-28T03:51:22.960Z`。本单仅一个 `billingLots`，`amount=100`、`remaining=100`、一年有效；按本单 reference 仅一条 +100「充值到账」及一条 0「支付宝确认收款」操作流水。同一支付宝交易号仅关联一单；当前余额 2,400，较付款前 2,300 增加 100。没有手工改余额、流水或会员。
- **通知时间证据**：Nginx 记录通知 POST 于当日 `11:51:22 +0800` 返回 HTTP 200，与订单确认时间对应。结合正式查询验签、交易号关联及权益记录，本笔 1 元实付、通知/查单、一次入账验收完成；不能外推所有异常、退款或后续交易均正确。
- **准确恢复点**：到账核查已完成，支付回跳路由待修。支付宝同步返回把参数追加到 hash 后，观测 URL 形态为 `/?paymentOrder=<订单标识>#/pricing&charset=...`，页面空白（AX 只有根）；手动进入 `/#/home?view=billing` 后页面恢复并显示到账。本次用户只要求核查到账，没有改业务代码或部署回跳修复，不能报告回跳正常。
- **业务入口**：网站「积分与充值」；`/#/pricing` 实际转到 `/#/home?view=billing`。继续操作时按当前页面入口定位。

## 证据边界与后续维护

创建本 Skill 时读取的是历史工具消息和浏览器调用参数，没有当时完整 AX/截图响应，也未访问线上支付宝或操作宝塔。后续核验以带日期的更新记录为准；仅固化有实际依据的标签与 URL，不把历史 nodeId 转写成猜测的菜单。

后续解决真实问题时，在对应 reference 原位更新，并在此追加简短、带日期的验证记录：项目/应用标识、页面或 SDK 的变化、实际结果、脱敏证据位置、仍未验证的环节。保留状态分层，不把只读探测升级成实付验收。业务现场报告不需要复制到 Skill；保存可定位的来源和可复用结论即可。

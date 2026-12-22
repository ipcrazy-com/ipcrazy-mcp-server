![IPCrazy MCP Server — AI Agent 代理控制平面](assets/banner.png)

**Language:** [English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

# @ipcrazy/mcp-server — IPCrazy 官方 Agent Skill 与 MCP 服务器

轻量级、零运行时依赖的 **IPCrazy 官方 Model Context Protocol (MCP) 服务器**与 **Agent Skill**（`SKILL.md` + `references/`），帮助 AI 编程助手与桌面客户端安全管理 **IPCrazy** 全球动态住宅代理（覆盖 229+ 国家/地区）与静态 ISP / 原生 / 运营商原生 **HTTP(S) & SOCKS5** 代理基础设施。

支持两种接入方式：**免安装的远程 Streamable HTTP MCP**（`https://ipcrazy.com/api/v1/mcp`）或 **本地 Stdio MCP**（`npx -y @ipcrazy/mcp-server`）。两种方式提供完全一致的 **22 个 MCP 工具（16 个只读 + 6 个写入）**。

---

## 核心特性

- **远程免安装 / 本地 Stdio 双模式**：既可直接连接 `https://ipcrazy.com/api/v1/mcp`（Streamable HTTP），也可基于 Node.js `>= 20.11.0` 本地零依赖运行 Stdio MCP。
- **22 个生产级 MCP 工具**：涵盖账户余额与账单查询、动态住宅子账号与自动补充管理、轮换/粘性（1–120 分钟）HTTP(S)/SOCKS5 凭证生成、静态 ISP 实时库存查询、订单精准报价，以及经确认的钱包扣款下单与续费。
- **内置 Agent Skill**：一条命令即可将 `ipcrazy-proxy` 技能（`SKILL.md`、`references/tools.md`、`references/safety-rules.md`）安装到 Claude Code、Codex、Cursor 及通用 `.agents` 客户端。
- **内置财务与安全护栏**：采用客户级隔离 API Key、默认只读优先，并在任何钱包扣款前强制执行 `quoteStoreOrder` → `expected_amount` 价格一致性校验。

---

## 1. 获取 IPCrazy API Key

1. 登录 IPCrazy 控制台，前往 **[Agent 与 MCP 集成页面](https://ipcrazy.com/dashboard/integrations/agent)**（或 **[API Keys 管理页面](https://ipcrazy.com/dashboard/api-keys)**）。
2. 创建账户 API Key（格式为 `ipc_live_...`）。
3. 将其配置为本地环境变量——**切勿将 API Key 直接粘贴到聊天窗口或提交至代码仓库**：

```bash
export IPCRAZY_API_KEY="ipc_live_<你的账户API_Key>"
export IPCRAZY_API_ORIGIN="https://ipcrazy.com"   # 可选（默认：https://ipcrazy.com）
```

> **Windows（PowerShell）：**
> ```powershell
> $env:IPCRAZY_API_KEY = "ipc_live_<你的账户API_Key>"
> $env:IPCRAZY_API_ORIGIN = "https://ipcrazy.com"
> ```

---

## 2. 快速开始

### 方式一：免安装远程 MCP（Streamable HTTP）

在支持 Streamable HTTP 的 MCP 客户端中直接配置：

- **Endpoint URL**：`https://ipcrazy.com/api/v1/mcp`
- **认证请求头**：`Authorization: Bearer <IPCRAZY_API_KEY>`

### 方式二：本地 Stdio MCP（`npx` / 全局 CLI）

需要 **Node.js `>= 20.11.0`**。

直接使用 `npx` 启动（无需预先安装）：

```bash
npx -y @ipcrazy/mcp-server
```

或全局安装：

```bash
npm install --global @ipcrazy/mcp-server
# 或直接从 GitHub 安装：
# npm install --global github:ipcrazy-com/ipcrazy-mcp-server
```

### 配置向导与 CLI 参数

运行 `--setup` 可打印本机 Node 路径、启动器路径、Skill 安装目录以及可直接复制的客户端配置片段：

```bash
npx -y @ipcrazy/mcp-server --setup
# 全局安装后也可运行：
ipcrazy-mcp --setup
```

一键将内置的 **IPCrazy Agent Skill** 安装到对应 AI 客户端：

```bash
ipcrazy-mcp --install-skill claude   # ~/.claude/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill codex    # ~/.codex/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill cursor   # ~/.cursor/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill agents   # ~/.agents/skills/ipcrazy-proxy
```

| 参数 | 说明 |
|---|---|
| *（无参数）* | 启动本地 Stdio MCP 服务器（自动兼容 NDJSON 与 `Content-Length` 帧格式） |
| `--setup` | 打印本地路径以及 Codex、Claude Code、Cursor 的注册配置命令 |
| `--install-skill <client>` | 安装内置 Agent Skill（支持 `codex`、`claude`、`cursor`、`agents`） |
| `--version`, `-v` | 打印当前包版本号 |
| `--help`, `-h` | 显示 CLI 帮助信息 |

---

## 3. 各客户端配置模板

### Claude Desktop

编辑 `claude_desktop_config.json`（macOS：`~/Library/Application Support/Claude/claude_desktop_config.json`；Windows：`%APPDATA%\Claude\claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<你的账户API_Key>"
      }
    }
  }
}
```

### Claude Code

**远程 Streamable HTTP（推荐）：**

```bash
claude mcp add --transport http --scope user ipcrazy https://ipcrazy.com/api/v1/mcp \
  --header "Authorization: Bearer $IPCRAZY_API_KEY"
```

**本地 Stdio：**

```bash
claude mcp add --scope user --transport stdio ipcrazy -- npx -y @ipcrazy/mcp-server
```

安装 Claude Code 技能：

```bash
npx -y @ipcrazy/mcp-server --install-skill claude
```

### Cursor

编辑 `~/.cursor/mcp.json`（或项目内的 `.cursor/mcp.json`）。

**本地 Stdio（自动读取本地环境变量）：**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

**远程 Streamable HTTP：**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "url": "https://ipcrazy.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

### Codex

编辑 `~/.codex/config.toml`：

```toml
[mcp_servers.ipcrazy]
command = "npx"
args = ["-y", "@ipcrazy/mcp-server"]
env_vars = ["IPCRAZY_API_ORIGIN", "IPCRAZY_API_KEY"]
```

安装 Codex 技能：

```bash
npx -y @ipcrazy/mcp-server --install-skill codex
```

### Windsurf

编辑 `~/.codeium/windsurf/mcp_config.json`：

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<你的账户API_Key>"
      }
    }
  }
}
```

### OpenCode

编辑 `opencode.json`：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ipcrazy": {
      "type": "local",
      "command": ["npx", "-y", "@ipcrazy/mcp-server"],
      "environment": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "{env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

---

## 4. MCP 工具完整参考（22 个工具）

远程 Streamable HTTP 与本地 Stdio 提供完全一致的 **22 个工具（16 个只读 + 6 个写入）**。机器可读清单详见 [`skill/references/tools.md`](skill/references/tools.md) 与 [`bundle-manifest.json`](bundle-manifest.json)。

### 账户与钱包（3 个只读）

| 工具名称 | 权限类型 | 用途说明 |
|---|---|---|
| `getDashboardSummary` | 只读 | 获取钱包余额、活跃静态代理、动态流量余量及近期订单总览 |
| `getWalletBalance` | 只读 | 查询钱包可用及待结算美元（USD）余额 |
| `listWalletTransactions` | 只读 | 查询近期钱包流水明细（充值、购买、续费、退款） |

### 动态住宅流量与子账号（5 个只读，3 个写入）

| 工具名称 | 权限类型 | 用途说明 |
|---|---|---|
| `listDynamicOverview` | 只读 | 查看动态子账号列表、剩余 GB 流量、配额、权益及前置条件 |
| `listDynamicRegions` | 只读 | 查询可选国家、省/州及城市列表（`COUNTRY` / `PROVINCE` / `CITY`） |
| `listDynamicDailyUsage` | 只读 | 按日期范围和可选子账号查询每日动态流量消耗（GB） |
| `generateDynamicProxyCredentials` | 只读 | 生成 HTTP(S)/SOCKS5 连接主机、端口、用户名和密码（支持 `ROTATING` 轮换或 1–120 分钟 `STICKY` 粘性会话） |
| `getDynamicAutoRefill` | 只读 | 读取动态流量的钱包自动补充规则 |
| `createDynamicSubaccount` | 写入 | 创建带 GB 配额的动态子账号（支持幂等） |
| `updateDynamicSubaccount` | 写入 | 修改子账号名称、配额或暂停/恢复状态（需携带乐观锁 `version`） |
| `updateDynamicAutoRefill` | 写入 | 开启、更新或关闭动态流量自动补充规则 |

### 商品目录、库存、报价与订单（5 个只读，1 个计费写入）

| 工具名称 | 权限类型 | 用途说明 |
|---|---|---|
| `getStoreCatalog` | 只读 | 查询在售动态流量套餐及静态 ISP / 原生 / 运营商原生地区与价格 |
| `getStaticInventory` | 只读 | 实时查询 `ISP`、`ISP_NATIVE` 或 `ISP_CARRIER_NATIVE` 各地区库存 |
| `quoteStoreOrder` | 只读 | 获取服务端权威 USD 报价（支持 `dynamic`、`static`、`renewal` 及可选 `promo_code`） |
| `listOrders` | 只读 | 查询历史购买与续费订单列表 |
| `getOrderDetail` | 只读 | 查看单个订单的完整规格与计费状态 |
| `checkoutStoreOrder` | **写入（计费受控）** | 使用 `quoteStoreOrder` 返回的精确 `expected_amount` 提交钱包扣款下单或续费 |

### 静态 ISP 资源与续费管理（3 个只读，2 个写入）

| 工具名称 | 权限类型 | 用途说明 |
|---|---|---|
| `listStaticResources` | 只读 | 列出名下静态代理、运行状态、到期时间、自动续费状态及备注 |
| `getStaticProxyCredentials` | 只读 | 获取活跃静态代理的真实连接主机、端口、协议、用户名与密码 |
| `getStaticRenewalForecast` | 只读 | 预测即将触发的静态代理自动续费清单与预计 USD 总额 |
| `setStaticAutoRenew` | 写入 | 开关静态代理自动续费并设置续费周期（支持的地区可选 `7` / `30` / `90` 天） |
| `setStaticResourceNote` | 写入 | 为静态代理添加或更新业务备注 |

---

## 5. 安全与扣款确认规则

内置 Agent Skill（[`skill/SKILL.md`](skill/SKILL.md) 与 [`skill/references/safety-rules.md`](skill/references/safety-rules.md)）默认执行以下安全规范：

1. **只读优先**：在执行任何写操作前，先调用只读工具（`getDashboardSummary`、`getWalletBalance`、`listDynamicOverview`、`listStaticResources`、`getStoreCatalog`、`getStaticInventory`）核实当前账户与库存状态。
2. **先报价、后确认、再扣款**：调用 `checkoutStoreOrder` 前必须先核对钱包余额与库存、调用 `quoteStoreOrder` 获取权威报价、向用户明确展示产品类型/地区/数量/周期与 USD 总价并获得明确确认，最后传入完全一致的 `expected_amount`。若报价与下单间价格变动，后端将返回 `PRICE_CHANGED` 并安全拦截。
3. **最小权限 API Key**：`ipc_live_...` 密钥仅限客户侧代理、钱包只读、订单与 MCP 操作，无法访问管理后台、修改密码或 MFA，也无法签发或吊销其他 API Key。
4. **凭证脱敏保护**：`IPCRAZY_API_KEY` 仅保存在本地环境变量中；除非用户明确要求输出可复制的明文凭证，摘要中默认对代理密码进行脱敏展示（如 `****abcd`）。
5. **禁止猜测网关地址**：始终通过 `generateDynamicProxyCredentials` 或 `getStaticProxyCredentials` 读取真实的 `host`、`port`、`protocol`、`username` 与 `password`，切勿根据静态出口 IP 自行拼接网关域名。
6. **B2B 企业合规范围**：IPCrazy 专注提供海外 HTTP(S) 与 SOCKS5 代理基础设施，适用于跨境电商运营、本地化 QA 测试、广告验证、SEO/SERP 监测、市场调研与 AI 数据采集等企业级场景。受反垃圾邮件策略限制，静态 ISP 套餐默认封禁出站 SMTP 端口（`25`、`465`、`587`）。

---

## 6. 自然语言示例指令

配置完成后，你可以直接向 AI 助手发送类似如下指令：

- *“查一下我的 IPCrazy 钱包余额、动态住宅剩余流量，以及未来 7 天内即将到期的静态 ISP 代理。”*
- *“用我的 `scraper-prod` 子账号生成一个美国加州 30 分钟粘性会话的 HTTP 代理凭证。”*
- *“查一下英国和日本 `ISP_NATIVE` 静态代理的实时库存，帮我报个 2 个 IP 买 30 天的价，先别下单。”*
- *“新建一个名为 `qa-eu` 的动态住宅子账号，配额设为 15 GB。”*
- *“查看我接下来的静态代理续费预测，并把美东那条静态代理开启 30 天自动续费。”*
- *“给我的德国静态 ISP 代理加上备注 `SERP-worker-02`，然后给我它的 SOCKS5 连接信息。”*

---

## 7. 常见问题排查

| 现象 / 错误信息 | 原因与解决方法 |
|---|---|
| `Missing IPCRAZY_API_KEY environment variable`（`-32001`） | 未检测到 `IPCRAZY_API_KEY`。请将其配置到系统环境变量或客户端的 `env` 字段中并重启客户端。 |
| `IPCrazy API key was rejected (HTTP 401)` | API Key 无效或已停用。请前往 [ipcrazy.com/dashboard/api-keys](https://ipcrazy.com/dashboard/api-keys) 核对密钥状态及账号认证状态。 |
| `IPCRAZY_API_ORIGIN must use https://`（`-32002`） | `IPCRAZY_API_ORIGIN` 必须为纯 HTTPS Origin（例如 `https://ipcrazy.com`），不要附加 `/api/v1` 路径或嵌入凭据。 |
| `checkoutStoreOrder` 返回 `PRICE_CHANGED` | 报价后商品价格或优惠码金额发生变化。请重新调用 `quoteStoreOrder` 确认最新美元总额后重试。 |
| `npx` 运行报语法错误或版本不兼容 | 请升级本地 Node.js 至 **`>= 20.11.0`**（通过 `node -v` 检查）。 |
| AI 客户端未识别 `ipcrazy-proxy` 技能 | 运行 `ipcrazy-mcp --install-skill <claude\|codex\|cursor\|agents>` 后重启对应 AI 客户端。 |

---

## 8. 本地开发与测试

```bash
npm test
npm run setup
```

---

## 相关链接

- **官方网站**：[https://ipcrazy.com](https://ipcrazy.com)
- **官方 Chrome 代理插件**：[IPCrazy Proxy（Chrome 应用商店）](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh)（[功能介绍](https://ipcrazy.com/zh/chrome-extension) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)）
- **产品文档**：[https://docs.ipcrazy.com](https://docs.ipcrazy.com)
- **Agent 与 MCP 集成控制台**：[https://ipcrazy.com/dashboard/integrations/agent](https://ipcrazy.com/dashboard/integrations/agent)
- **X (Twitter)**：[https://x.com/IPCrazy_com](https://x.com/IPCrazy_com)

## 开源协议

MIT © [IPCrazy](https://ipcrazy.com)

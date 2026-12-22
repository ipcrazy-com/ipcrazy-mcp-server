![IPCrazy MCP Server — AI Agent Proxy Control Plane](assets/banner.png)

**Language:** [English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

# @ipcrazy/mcp-server — Official IPCrazy Agent Skill & MCP Server

Official, zero-dependency **Model Context Protocol (MCP) server** and **Agent Skill** (`SKILL.md` + `references/`) for managing **IPCrazy** global dynamic residential (229+ geos) and static ISP / Native / Carrier Native **HTTP(S) & SOCKS5** proxy infrastructure from AI coding agents and desktop clients.

Use it either as a **zero-install Remote Streamable HTTP MCP** endpoint (`https://ipcrazy.com/api/v1/mcp`) or as a **local stdio MCP server** (`npx -y @ipcrazy/mcp-server`). Both transports expose the exact same **22 MCP tools (16 Read + 6 Write)**.

---

## Features

- **Zero-Install Remote or Local Stdio**: Connect directly to `https://ipcrazy.com/api/v1/mcp` over Streamable HTTP, or run locally over stdio with Node.js `>= 20.11.0` and zero runtime dependencies.
- **22 Production MCP Tools**: Inspect balances and ledgers, manage dynamic residential sub-accounts and auto-refill rules, generate rotating or sticky (1–120 min) HTTP(S)/SOCKS5 credentials, check real-time static ISP inventory, quote orders, and execute confirmed wallet-funded purchases or renewals.
- **Bundled Agent Skill**: One-command installation of `ipcrazy-proxy` (`SKILL.md`, `references/tools.md`, `references/safety-rules.md`) for Claude Code, Codex, Cursor, and universal `.agents` clients.
- **Built-In Financial & Security Guardrails**: Customer-scoped API keys, read-only-first workflows, and mandatory `quoteStoreOrder` → `expected_amount` price verification before any wallet debit.

---

## 1. Get an IPCrazy API Key

1. Sign in to the IPCrazy dashboard and open **[Agent & MCP Integrations](https://ipcrazy.com/dashboard/integrations/agent)** (or **[API Keys](https://ipcrazy.com/dashboard/api-keys)**).
2. Create an account API key (`ipc_live_...`).
3. Store it as a local environment variable — **never paste API keys into chat prompts or commit them to source control**:

```bash
export IPCRAZY_API_KEY="ipc_live_<your-account-api-key>"
export IPCRAZY_API_ORIGIN="https://ipcrazy.com"   # Optional (default: https://ipcrazy.com)
```

> **Windows (PowerShell):**
> ```powershell
> $env:IPCRAZY_API_KEY = "ipc_live_<your-account-api-key>"
> $env:IPCRAZY_API_ORIGIN = "https://ipcrazy.com"
> ```

---

## 2. Quickstart

### Option A: Zero-Install Remote MCP (Streamable HTTP)

Point any MCP client that supports Streamable HTTP directly to:

- **Endpoint URL:** `https://ipcrazy.com/api/v1/mcp`
- **Authorization Header:** `Authorization: Bearer <IPCRAZY_API_KEY>`

### Option B: Local Stdio MCP (`npx` / Global CLI)

Requires **Node.js `>= 20.11.0`**.

Run directly via `npx` (no pre-install required):

```bash
npx -y @ipcrazy/mcp-server
```

Or install globally from npm or GitHub:

```bash
npm install --global @ipcrazy/mcp-server
# or directly from GitHub:
# npm install --global github:ipcrazy-com/ipcrazy-mcp-server
```

### Setup Helper & CLI Flags

Run `--setup` to print your local Node binary path, launcher path, skill directories, and ready-to-paste client snippets:

```bash
npx -y @ipcrazy/mcp-server --setup
# or if installed globally:
ipcrazy-mcp --setup
```

Install the bundled **IPCrazy Agent Skill** (`SKILL.md` + `references/`) into your AI client:

```bash
ipcrazy-mcp --install-skill claude   # ~/.claude/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill codex    # ~/.codex/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill cursor   # ~/.cursor/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill agents   # ~/.agents/skills/ipcrazy-proxy
```

| Flag | Description |
|---|---|
| *(no flags)* | Start the local stdio MCP server (auto-detects NDJSON and `Content-Length` framing) |
| `--setup` | Print local paths and client registration commands for Codex, Claude Code, and Cursor |
| `--install-skill <client>` | Install the bundled Agent Skill (`codex`, `claude`, `cursor`, or `agents`) |
| `--version`, `-v` | Print package version |
| `--help`, `-h` | Show CLI usage help |

---

## 3. Client Configurations

### Claude Desktop

Add to your `claude_desktop_config.json` (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS, `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<your-account-api-key>"
      }
    }
  }
}
```

### Claude Code

**Remote Streamable HTTP (recommended):**

```bash
claude mcp add --transport http --scope user ipcrazy https://ipcrazy.com/api/v1/mcp \
  --header "Authorization: Bearer $IPCRAZY_API_KEY"
```

**Local Stdio:**

```bash
claude mcp add --scope user --transport stdio ipcrazy -- npx -y @ipcrazy/mcp-server
```

Install the Agent Skill for Claude Code:

```bash
npx -y @ipcrazy/mcp-server --install-skill claude
```

### Cursor

Add to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in your project).

**Local Stdio (reads your local shell environment):**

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

**Remote Streamable HTTP:**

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

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.ipcrazy]
command = "npx"
args = ["-y", "@ipcrazy/mcp-server"]
env_vars = ["IPCRAZY_API_ORIGIN", "IPCRAZY_API_KEY"]
```

Install the Agent Skill for Codex:

```bash
npx -y @ipcrazy/mcp-server --install-skill codex
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<your-account-api-key>"
      }
    }
  }
}
```

### OpenCode

Add to `opencode.json`:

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

## 4. MCP Tool Reference (22 Tools)

All 22 tools (**16 Read** + **6 Write**) are available identically over Remote Streamable HTTP and Local Stdio. See [`skill/references/tools.md`](skill/references/tools.md) and [`bundle-manifest.json`](bundle-manifest.json) for machine-readable metadata.

### Account & Wallet (3 Read)

| Tool | Access | Purpose |
|---|---|---|
| `getDashboardSummary` | Read | Wallet balance, active static proxies, dynamic GB, and recent orders overview |
| `getWalletBalance` | Read | Available and pending USD wallet balances |
| `listWalletTransactions` | Read | Recent wallet ledger entries (top-ups, purchases, renewals, refunds) |

### Dynamic Residential Traffic & Sub-Accounts (5 Read, 3 Write)

| Tool | Access | Purpose |
|---|---|---|
| `listDynamicOverview` | Read | Dynamic sub-accounts, remaining GB, quotas, entitlements, and prerequisites |
| `listDynamicRegions` | Read | Selectable countries, provinces, and cities (`COUNTRY` / `PROVINCE` / `CITY`) |
| `listDynamicDailyUsage` | Read | Daily dynamic traffic usage (GB) by date range and optional sub-account |
| `generateDynamicProxyCredentials` | Read | Generate HTTP(S)/SOCKS5 connection host, port, username, and password (`ROTATING` or `STICKY` 1–120m) |
| `getDynamicAutoRefill` | Read | Read automatic wallet-funded dynamic traffic refill settings |
| `createDynamicSubaccount` | Write | Create a dynamic sub-account with a GB quota (idempotent) |
| `updateDynamicSubaccount` | Write | Update name, GB quota, or pause/resume a sub-account (requires optimistic `version`) |
| `updateDynamicAutoRefill` | Write | Enable, update, or disable automatic dynamic traffic refill rules |

### Catalog, Inventory, Quotes & Orders (5 Read, 1 Write — Billing-Gated)

| Tool | Access | Purpose |
|---|---|---|
| `getStoreCatalog` | Read | Live dynamic plans and static ISP / Native / Carrier Native regions & pricing |
| `getStaticInventory` | Read | Real-time stock check for `ISP`, `ISP_NATIVE`, or `ISP_CARRIER_NATIVE` regions |
| `quoteStoreOrder` | Read | Authoritative USD quote (supports `dynamic`, `static`, `renewal`, and optional `promo_code`) |
| `listOrders` | Read | List customer purchase and renewal orders |
| `getOrderDetail` | Read | Full specification and billing status for a single order |
| `checkoutStoreOrder` | **Write (Billing-Gated)** | Submit a wallet-funded order or renewal using exact `expected_amount` from `quoteStoreOrder` |

### Static ISP Resources & Renewals (3 Read, 2 Write)

| Tool | Access | Purpose |
|---|---|---|
| `listStaticResources` | Read | List owned static proxies, statuses, expiry timestamps, auto-renew, and notes |
| `getStaticProxyCredentials` | Read | Reveal live connection host, port, protocol, username, and password for an active static proxy |
| `getStaticRenewalForecast` | Read | Upcoming static proxy auto-renewals and projected USD totals |
| `setStaticAutoRenew` | Write | Toggle auto-renew and set renewal duration (`7` / `30` / `90` days where offered) |
| `setStaticResourceNote` | Write | Attach or update a customer note on a static proxy |

---

## 5. Safety & Confirmation Rules

The bundled Agent Skill ([`skill/SKILL.md`](skill/SKILL.md) & [`skill/references/safety-rules.md`](skill/references/safety-rules.md)) enforces strict operational guardrails:

1. **Read-Only First**: Agents inspect current state (`getDashboardSummary`, `getWalletBalance`, `listDynamicOverview`, `listStaticResources`, `getStoreCatalog`, `getStaticInventory`) before proposing any write operation.
2. **Mandatory Quote & User Confirmation Before Billing**: `checkoutStoreOrder` is never called without first checking balance/inventory, calling `quoteStoreOrder`, presenting the exact product tier, region, quantity, duration, and USD total for explicit user confirmation, and passing the exact `expected_amount`. If pricing changes between quote and checkout, the API safely rejects the request with `PRICE_CHANGED`.
3. **Scoped Account API Keys**: `ipc_live_...` keys are strictly customer-scoped — they cannot access admin APIs, change passwords or MFA, or create/revoke other API keys.
4. **Secret Hygiene**: `IPCRAZY_API_KEY` stays in local environment variables. Proxy passwords are masked (e.g., `****abcd`) in summaries unless you explicitly ask for copy-ready credentials.
5. **Exact Gateway Endpoints**: Agents always read actual `host`, `port`, `protocol`, `username`, and `password` from `generateDynamicProxyCredentials` or `getStaticProxyCredentials` — never guessing gateway hostnames from static exit IPs.
6. **B2B Proxy Policy**: IPCrazy provides overseas HTTP(S) and SOCKS5 proxy infrastructure for e-commerce operations, localization QA, ad verification, SEO/SERP monitoring, market research, and AI data pipelines. Outbound SMTP ports (`25`, `465`, `587`) are blocked on static ISP tiers by anti-spam policy.

---

## 6. Example Prompts

Once connected, you can ask your AI agent directly in natural language:

- *"Check my IPCrazy wallet balance, remaining dynamic residential GB, and any static ISP proxies expiring within 7 days."*
- *"Generate a sticky 30-minute US California HTTP proxy credential from my `scraper-prod` sub-account."*
- *"Check real-time stock for UK and Japan `ISP_NATIVE` static proxies and quote 2 IPs for 30 days—do not buy yet."*
- *"Create a new dynamic residential sub-account named `qa-eu` with a 15 GB quota."*
- *"Show my upcoming static proxy renewal forecast and enable 30-day auto-renew on my US East static proxy."*
- *"Add the note `SERP-worker-02` to my German static ISP proxy and show its SOCKS5 connection string."*

---

## 7. Troubleshooting

| Symptom / Error | Cause & Fix |
|---|---|
| `Missing IPCRAZY_API_KEY environment variable` (`-32001`) | Set `IPCRAZY_API_KEY=ipc_live_...` in your local environment or MCP client `env` block, then restart the client. |
| `IPCrazy API key was rejected (HTTP 401)` | Verify the key is active and belongs to a verified account at [ipcrazy.com/dashboard/api-keys](https://ipcrazy.com/dashboard/api-keys). |
| `IPCRAZY_API_ORIGIN must use https://` (`-32002`) | Set `IPCRAZY_API_ORIGIN=https://ipcrazy.com` (HTTPS origin only — no `/api/v1` path suffix and no embedded credentials). |
| `PRICE_CHANGED` on `checkoutStoreOrder` | Pricing or promo calculation changed since the quote. Re-run `quoteStoreOrder`, confirm the updated USD amount, and retry with the new `expected_amount`. |
| `npx` fails with syntax or Node version error | Upgrade to **Node.js `>= 20.11.0`** (`node -v`). |
| AI client does not see the `ipcrazy-proxy` skill | Run `ipcrazy-mcp --install-skill <claude\|codex\|cursor\|agents>` and restart your AI client. |

---

## 8. Development & Tests

```bash
npm test
npm run setup
```

---

## Links & Support

- **Website:** [https://ipcrazy.com](https://ipcrazy.com)
- **Chrome Extension (Manifest V3):** [IPCrazy Proxy on Chrome Web Store](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) ([Overview](https://ipcrazy.com/chrome-extension) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension))
- **Documentation:** [https://docs.ipcrazy.com](https://docs.ipcrazy.com)
- **Agent & MCP Dashboard:** [https://ipcrazy.com/dashboard/integrations/agent](https://ipcrazy.com/dashboard/integrations/agent)
- **X (Twitter):** [https://x.com/IPCrazy_com](https://x.com/IPCrazy_com)

## License

MIT © [IPCrazy](https://ipcrazy.com)

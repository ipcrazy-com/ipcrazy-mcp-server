---
name: ipcrazy-proxy
description: Operate IPCrazy dynamic residential and static ISP proxy accounts safely through the IPCrazy MCP server. Use when the user asks to check wallet balance, inspect dynamic traffic or sub-accounts, generate HTTP(S)/SOCKS5 connection details, check static ISP inventory, quote prices, purchase or renew proxies, or manage auto-renew and notes.
---

# IPCrazy Proxy Agent Skill

Use this skill whenever the user wants to inspect, configure, quote, buy, or renew **IPCrazy** overseas B2B HTTP(S)/SOCKS5 proxy resources via the connected `ipcrazy` MCP server.

## Mandatory Safety Rules

1. **Read-only first**: Start with read-only tools (`getDashboardSummary`, `getWalletBalance`, `listDynamicOverview`, `listStaticResources`, `getStoreCatalog`, `getStaticInventory`) before proposing any change.
2. **Quote & confirm before spending**: Never call `checkoutStoreOrder` without:
   - Checking wallet balance (`getWalletBalance`) and live inventory (`getStaticInventory`, for static IPs);
   - Calling `quoteStoreOrder` to get the authoritative `amount`;
   - Presenting the exact product, region, duration, quantity, and USD total to the user and receiving explicit confirmation;
   - Passing the exact `expected_amount` from `quoteStoreOrder`.
3. **Never expose secrets**:
   - Never ask the user to paste `IPCRAZY_API_KEY` into chat or command arguments; guide them to set it as a local environment variable instead.
   - Never confuse the account API key (`ipc_live_...`) with a proxy connection password.
   - Mask proxy passwords (e.g., `****abcd`) in summaries unless the user explicitly asks for copy-ready credentials.
4. **Never guess connection hosts or ports**:
   - Always read actual `host`, `port`, `protocol`, `username`, and `password` from `generateDynamicProxyCredentials` or `getStaticProxyCredentials`.
   - A static proxy's exit IP is not necessarily its gateway host (`static.ipcrazy.com`, `eu.ipcrazy.com`, `na.ipcrazy.com`, `gate.ipcrazy.com`, or `asia.gate.ipcrazy.com`).
5. **Strict B2B scope**:
   - IPCrazy provides overseas HTTP(S)/SOCKS5 proxy infrastructure for e-commerce, localization QA, ad verification, SEO/SERP monitoring, market research, and AI data pipelines.
   - Note that outbound SMTP ports (`25`, `465`, `587`) are blocked on static ISP tiers by anti-spam policy.

## Quick Workflows

- **Inspect existing resources**: Call `listDynamicOverview` and `listStaticResources` → let the user pick a sub-account or static proxy → call `generateDynamicProxyCredentials` or `getStaticProxyCredentials`.
- **Buy dynamic traffic**: `getWalletBalance` → `getStoreCatalog` → `quoteStoreOrder(product: "dynamic", plan_code)` → confirm with user → `checkoutStoreOrder`.
- **Buy static ISP / Native / Carrier Native**: `getWalletBalance` → `getStoreCatalog` → `getStaticInventory` → `quoteStoreOrder(product: "static", ...)` → confirm with user → `checkoutStoreOrder`.
- **Renew static ISP**: `listStaticResources` → `quoteStoreOrder(product: "renewal", resource_ids, duration_days)` → confirm with user → `checkoutStoreOrder`.

## References

- Full 22-tool catalog & argument reference: [references/tools.md](references/tools.md)
- Detailed security & operational guardrails: [references/safety-rules.md](references/safety-rules.md)

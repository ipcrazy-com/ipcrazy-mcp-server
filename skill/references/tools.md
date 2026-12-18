# IPCrazy MCP Tool Catalog (22 Tools)

## Account & Wallet (3 Read)

| Tool | Access | Purpose |
|---|---|---|
| `getDashboardSummary` | Read | Wallet balance, active static proxies, dynamic GB, and recent orders overview |
| `getWalletBalance` | Read | Available and pending USD wallet balances |
| `listWalletTransactions` | Read | Recent wallet ledger entries (top-ups, purchases, renewals, refunds) |

## Dynamic Residential Traffic & Sub-Accounts (5 Read, 3 Write)

| Tool | Access | Purpose |
|---|---|---|
| `listDynamicOverview` | Read | Dynamic sub-accounts, remaining GB, quotas, entitlements, and prerequisites |
| `listDynamicRegions` | Read | Selectable countries, provinces, and cities (`COUNTRY` / `PROVINCE` / `CITY`) |
| `listDynamicDailyUsage` | Read | Daily dynamic traffic usage (GB) by date range and optional sub-account |
| `generateDynamicProxyCredentials` | Read | Generate HTTP(S)/SOCKS5 connection host, port, username, password (`ROTATING` or `STICKY` 1–120m) |
| `getDynamicAutoRefill` | Read | Read automatic wallet-funded dynamic traffic refill settings |
| `createDynamicSubaccount` | Write | Create a dynamic sub-account with a GB quota (idempotent) |
| `updateDynamicSubaccount` | Write | Update name, GB quota, or pause/resume an existing sub-account (requires optimistic `version`) |
| `updateDynamicAutoRefill` | Write | Enable, update, or disable automatic dynamic traffic refill rules |

## Catalog, Inventory, Quotes & Orders (5 Read, 1 Write)

| Tool | Access | Purpose |
|---|---|---|
| `getStoreCatalog` | Read | Live dynamic plans and static ISP / Native / Carrier Native regions & pricing |
| `getStaticInventory` | Read | Real-time stock check for `ISP`, `ISP_NATIVE`, or `ISP_CARRIER_NATIVE` regions |
| `quoteStoreOrder` | Read | Authoritative USD quote (supports `dynamic`, `static`, `renewal`, and optional `promo_code`) |
| `listOrders` | Read | List customer purchase and renewal orders |
| `getOrderDetail` | Read | Full specification and billing status for a single order |
| `checkoutStoreOrder` | Write | Submit wallet-funded order or renewal using exact `expected_amount` from `quoteStoreOrder` |

## Static ISP Resources & Renewals (3 Read, 2 Write)

| Tool | Access | Purpose |
|---|---|---|
| `listStaticResources` | Read | List owned static proxies, statuses, expiry timestamps, auto-renew, and notes |
| `getStaticProxyCredentials` | Read | Reveal live connection host, port, protocol, username, and password for an active static proxy |
| `getStaticRenewalForecast` | Read | Upcoming static proxy auto-renewals and projected USD totals |
| `setStaticAutoRenew` | Write | Toggle auto-renew and set renewal duration (`7` / `30` / `90` days where offered) |
| `setStaticResourceNote` | Write | Attach or update a customer note on a static proxy |

# IPCrazy Agent Safety & Operational Guardrails

## Authentication & Secret Handling
- Account API keys (`ipc_live_...`) are scoped strictly to customer proxy, wallet read, order, and MCP operations.
- API keys can never access admin routes, change account passwords, modify MFA, or issue/revoke other API keys.
- Never log, echo, commit, or paste `IPCRAZY_API_KEY` into chat, source code, or command-line flags.
- Set `IPCRAZY_API_ORIGIN=https://ipcrazy.com` (origin only, no `/api/v1` suffix).

## Purchasing & Renewal Safety
- Every `checkoutStoreOrder` call requires `expected_amount` matching the live quote returned by `quoteStoreOrder`. If pricing changed between quote and checkout, the backend rejects with `PRICE_CHANGED`.
- Always confirm:
  1. Product tier (`dynamic`, `ISP`, `ISP_NATIVE`, `ISP_CARRIER_NATIVE`, or `renewal`)
  2. Region(s), quantity, and duration (`7` / `30` / `90` days)
  3. Authoritative USD total vs available wallet balance
  before submitting `checkoutStoreOrder`.

## Proxy Connection Rules
- Use `HTTP(S)` endpoints for Chrome / Edge browser extensions (`IPCrazy Proxy`) to allow automatic background authentication without popups.
- Never derive a proxy gateway hostname from a static exit IP; always read `host` and `port` from `getStaticProxyCredentials` or `generateDynamicProxyCredentials`.
- Outbound SMTP (`25`, `465`, `587`) is blocked on static proxy tiers; HTTPS (`443`) webmail and HTTP APIs operate normally.

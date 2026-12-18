# @ipcrazy/mcp-server — Official IPCrazy Agent Skill & MCP Server

One lightweight, zero-dependency package bundling the **IPCrazy Agent Skill** (`SKILL.md` + `references/`) and **local stdio MCP server** for Claude Code, Codex, Cursor, and MCP-compatible AI agents.

IPCrazy also provides a **zero-install Remote Streamable HTTP MCP** endpoint at `https://ipcrazy.com/api/v1/mcp` with the exact same 22 tools (15 Read + 7 Write).

## Quick Start

### Option 1: Zero-Install Remote MCP (Streamable HTTP)

Create an account API key at [ipcrazy.com/dashboard/api-keys](https://ipcrazy.com/dashboard/api-keys), then point your MCP client to:

- **URL**: `https://ipcrazy.com/api/v1/mcp`
- **Header**: `Authorization: Bearer <IPCRAZY_API_KEY>`

### Option 2: Local Stdio MCP + Agent Skill

Requires Node.js `>= 20.11.0`.

```bash
npm install --global github:ipcrazy-com/ipcrazy-mcp-server
ipcrazy-mcp --setup
```

Install the bundled Agent Skill into your client:

```bash
ipcrazy-mcp --install-skill claude   # ~/.claude/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill codex    # ~/.codex/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill cursor   # ~/.cursor/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill agents   # ~/.agents/skills/ipcrazy-proxy
```

Set your local environment variables (never paste API keys into chat):

```bash
IPCRAZY_API_ORIGIN=https://ipcrazy.com
IPCRAZY_API_KEY=ipc_live_<your-account-api-key>
```

## Available Tools (22)

See [`skill/references/tools.md`](skill/references/tools.md) and [`bundle-manifest.json`](bundle-manifest.json) for the complete list of Read and Write tools.

## Security

- `IPCRAZY_API_KEY` stays strictly in your local environment variables.
- Account API keys are customer-scoped only — they cannot access admin APIs, modify passwords/MFA, or mint/revoke API keys.
- Purchases and renewals enforce authoritative `quoteStoreOrder` → `expected_amount` price verification before wallet capture.

## Development & Tests

```bash
npm test
```

## License

MIT © [IPCrazy](https://ipcrazy.com)

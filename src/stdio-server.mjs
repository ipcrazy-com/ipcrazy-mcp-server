import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveRuntimeConfig } from './config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'bundle-manifest.json'), 'utf8')
);

const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

function rpcResult(id, result) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

export async function handleJsonRpcMessage(
  message,
  { env = process.env, fetchImpl = fetch } = {}
) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0') {
    return rpcError(null, -32600, 'Invalid JSON-RPC 2.0 request');
  }

  const { id, method, params = {} } = message;

  // Notifications expect no response body.
  if (
    id === undefined ||
    method === 'notifications/initialized' ||
    (typeof method === 'string' && method.startsWith('notifications/'))
  ) {
    return null;
  }

  if (method === 'ping') {
    return rpcResult(id, {});
  }

  if (method === 'initialize') {
    const requested =
      typeof params.protocolVersion === 'string'
        ? params.protocolVersion
        : '2025-03-26';
    const protocolVersion = SUPPORTED_VERSIONS.includes(requested)
      ? requested
      : '2025-03-26';
    return rpcResult(id, {
      protocolVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: {
        name: manifest.serverName,
        version: manifest.version,
      },
      instructions:
        'IPCrazy proxy management MCP server. Prefer read-only tools first. Always check wallet balance, inventory, and quoteStoreOrder before asking the user to confirm checkoutStoreOrder. Never print raw API keys or unmasked proxy passwords unless explicitly requested.',
    });
  }

  let runtime;
  try {
    runtime = resolveRuntimeConfig(env);
  } catch (err) {
    return rpcError(id, -32002, err instanceof Error ? err.message : String(err));
  }

  if (!runtime.hasApiKey) {
    return rpcError(
      id,
      -32001,
      'Missing IPCRAZY_API_KEY environment variable. Create an account API key at https://ipcrazy.com/dashboard/api-keys and configure IPCRAZY_API_KEY locally (never paste it in chat).'
    );
  }

  let res;
  try {
    res = await fetchImpl(runtime.mcpUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${runtime.apiKey}`,
        'User-Agent': `ipcrazy-mcp-server/${manifest.version}`,
      },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    });
  } catch (err) {
    return rpcError(
      id,
      -32003,
      `Failed to reach IPCrazy MCP endpoint (${runtime.mcpUrl}): ${err instanceof Error ? err.message : String(err)}`
    );
  }

  if (res.status === 401) {
    return rpcError(
      id,
      -32001,
      'IPCrazy API key was rejected (HTTP 401). Verify IPCRAZY_API_KEY is active and belongs to a verified account at https://ipcrazy.com/dashboard/api-keys.'
    );
  }

  let body;
  try {
    body = await res.json();
  } catch {
    return rpcError(
      id,
      -32004,
      `Unexpected non-JSON response from IPCrazy API (HTTP ${res.status}).`
    );
  }

  if (!res.ok && !body?.error) {
    return rpcError(id, -32004, `IPCrazy API returned HTTP ${res.status}.`);
  }

  // Ensure response id matches request id.
  return { ...body, jsonrpc: '2.0', id };
}

/**
 * Starts the stdio MCP transport.
 * Auto-detects both NDJSON (newline-delimited JSON) and Content-Length framing.
 */
export function startStdioServer({
  input = process.stdin,
  output = process.stdout,
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  let buffer = Buffer.alloc(0);
  let useContentLength = false;

  const send = (payload) => {
    if (!payload) return;
    const json = JSON.stringify(payload);
    if (useContentLength) {
      const len = Buffer.byteLength(json, 'utf8');
      output.write(`Content-Length: ${len}\r\n\r\n${json}`);
    } else {
      output.write(`${json}\n`);
    }
  };

  const dispatch = async (rawText) => {
    let msg;
    try {
      msg = JSON.parse(rawText);
    } catch {
      send(rpcError(null, -32700, 'Parse error: invalid JSON'));
      return;
    }
    const response = await handleJsonRpcMessage(msg, { env, fetchImpl });
    if (response) send(response);
  };

  const drain = () => {
    while (buffer.length > 0) {
      const asStr = buffer.toString('utf8');
      if (asStr.startsWith('Content-Length:')) {
        useContentLength = true;
        const headerEnd = buffer.indexOf('\r\n\r\n');
        if (headerEnd === -1) return;
        const header = buffer.subarray(0, headerEnd).toString('utf8');
        const match = /Content-Length:\s*(\d+)/i.exec(header);
        if (!match) {
          buffer = buffer.subarray(headerEnd + 4);
          continue;
        }
        const length = Number.parseInt(match[1], 10);
        const total = headerEnd + 4 + length;
        if (buffer.length < total) return;
        const body = buffer.subarray(headerEnd + 4, total).toString('utf8');
        buffer = buffer.subarray(total);
        void dispatch(body);
        continue;
      }

      const nl = buffer.indexOf('\n');
      if (nl === -1) return;
      const line = buffer.subarray(0, nl).toString('utf8').trim();
      buffer = buffer.subarray(nl + 1);
      if (line) void dispatch(line);
    }
  };

  input.on('data', (chunk) => {
    buffer = Buffer.concat([
      buffer,
      Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'),
    ]);
    drain();
  });
}

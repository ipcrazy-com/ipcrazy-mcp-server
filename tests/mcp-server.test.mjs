import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { DEFAULT_ORIGIN, normalizeOrigin } from '../src/config.mjs';
import { formatSetupGuide, installSkill } from '../src/setup.mjs';
import { handleJsonRpcMessage } from '../src/stdio-server.mjs';

test('normalizeOrigin enforces HTTPS and strips extra paths', () => {
  assert.equal(normalizeOrigin(undefined), DEFAULT_ORIGIN);
  assert.equal(normalizeOrigin('https://ipcrazy.com/api/v1/'), 'https://ipcrazy.com');
  assert.equal(normalizeOrigin('http://127.0.0.1:4000/test'), 'http://127.0.0.1:4000');
  assert.throws(() => normalizeOrigin('http://ipcrazy.com'));
  assert.throws(() => normalizeOrigin('https://user:pass@ipcrazy.com'));
});

test('formatSetupGuide prints approved origin, skill targets, and client configs', () => {
  const out = formatSetupGuide({
    homeDir: '/tmp/fake-home',
    nodeExec: '/usr/local/bin/node',
  });
  assert.ok(out.includes('https://ipcrazy.com'));
  assert.ok(out.includes('https://ipcrazy.com/api/v1/mcp'));
  assert.ok(out.includes('--install-skill codex'));
  assert.ok(out.includes('--install-skill claude'));
  assert.ok(out.includes('IPCRAZY_API_ORIGIN'));
  assert.ok(out.includes('IPCRAZY_API_KEY'));
});

test('installSkill copies SKILL.md and references/ into target client directory', () => {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'ipcrazy-skill-'));
  try {
    const res = installSkill('claude', tmpHome);
    assert.equal(res.hasSkillMd, true);
    assert.equal(res.hasRefs, true);
    assert.ok(fs.existsSync(path.join(res.target, 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(res.target, 'references', 'tools.md')));
    assert.ok(
      fs.existsSync(path.join(res.target, 'references', 'safety-rules.md'))
    );
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('stdio JSON-RPC handler supports initialize, ping, missing-key error, and remote forwarding', async () => {
  const init = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26' },
  });
  assert.equal(init.result.serverInfo.name, 'ipcrazy-mcp');

  const notif = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    method: 'notifications/initialized',
  });
  assert.equal(notif, null);

  const missingKey = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { env: { IPCRAZY_API_ORIGIN: 'https://ipcrazy.com' } }
  );
  assert.equal(missingKey.error.code, -32001);

  let seenUrl = '';
  let seenAuth = '';
  const forwarded = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 3, method: 'tools/list' },
    {
      env: {
        IPCRAZY_API_ORIGIN: 'https://ipcrazy.com',
        IPCRAZY_API_KEY: 'ipc_live_testkey',
      },
      fetchImpl: async (url, initOpts) => {
        seenUrl = String(url);
        seenAuth = initOpts.headers.Authorization;
        return new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: 3,
            result: { tools: [{ name: 'getWalletBalance' }] },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      },
    }
  );
  assert.equal(seenUrl, 'https://ipcrazy.com/api/v1/mcp');
  assert.equal(seenAuth, 'Bearer ipc_live_testkey');
  assert.equal(forwarded.result.tools[0].name, 'getWalletBalance');
});

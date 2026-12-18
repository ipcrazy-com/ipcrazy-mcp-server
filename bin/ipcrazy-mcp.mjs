#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatSetupGuide, installSkill } from '../src/setup.mjs';
import { startStdioServer } from '../src/stdio-server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')
);

const args = process.argv.slice(2);

if (args.includes('--version') || args.includes('-v')) {
  console.log(`${pkg.name} ${pkg.version}`);
  process.exit(0);
}

if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: ipcrazy-mcp [options]

Options:
  --setup                    Print local paths and registration commands for Codex, Claude Code, and Cursor
  --install-skill <client>   Install bundled Agent Skill (codex | claude | cursor | agents)
  --version, -v              Print package version
  --help, -h                 Show help

With no flags, starts the local stdio MCP server (reads IPCRAZY_API_ORIGIN and IPCRAZY_API_KEY).`);
  process.exit(0);
}

if (args.includes('--setup')) {
  console.log(formatSetupGuide());
  process.exit(0);
}

const installIdx = args.indexOf('--install-skill');
if (installIdx !== -1) {
  const client = args[installIdx + 1];
  try {
    const res = installSkill(client);
    console.log(
      `Installed IPCrazy Agent Skill for "${res.client}" at:\n  ${res.target}\nVerified: SKILL.md and references/ present. Restart your AI client to discover it.`
    );
    process.exit(0);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

startStdioServer();

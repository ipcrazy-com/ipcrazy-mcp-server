import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_ORIGIN } from './config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(__dirname, '..');
export const SKILL_SOURCE_DIR = path.join(PACKAGE_ROOT, 'skill');
export const BIN_LAUNCHER_PATH = path.join(
  PACKAGE_ROOT,
  'bin',
  'ipcrazy-mcp.mjs'
);

export function getClientSkillTargets(homeDir = os.homedir()) {
  return {
    codex: path.join(homeDir, '.codex', 'skills', 'ipcrazy-proxy'),
    claude: path.join(homeDir, '.claude', 'skills', 'ipcrazy-proxy'),
    cursor: path.join(homeDir, '.cursor', 'skills', 'ipcrazy-proxy'),
    agents: path.join(homeDir, '.agents', 'skills', 'ipcrazy-proxy'),
  };
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function installSkill(client, homeDir = os.homedir()) {
  const key = String(client || '').toLowerCase();
  const targets = getClientSkillTargets(homeDir);
  const target = targets[key];
  if (!target) {
    throw new Error(
      `Unknown client "${client}". Supported targets: ${Object.keys(targets).join(', ')}.`
    );
  }
  copyDirRecursive(SKILL_SOURCE_DIR, target);
  const hasSkillMd = fs.existsSync(path.join(target, 'SKILL.md'));
  const hasRefs = fs.existsSync(path.join(target, 'references', 'tools.md'));
  if (!hasSkillMd || !hasRefs) {
    throw new Error(`Skill installation incomplete at ${target}`);
  }
  return { client: key, target, hasSkillMd, hasRefs };
}

export function formatSetupGuide({
  homeDir = os.homedir(),
  nodeExec = process.execPath,
} = {}) {
  const targets = getClientSkillTargets(homeDir);
  const launcher = BIN_LAUNCHER_PATH.replace(/\\/g, '/');
  const nodeBin = nodeExec.replace(/\\/g, '/');
  const skillSrc = SKILL_SOURCE_DIR.replace(/\\/g, '/');

  return [
    '=== IPCrazy Agent Skill & Local MCP Setup ===',
    '',
    `Approved API Origin : ${DEFAULT_ORIGIN}`,
    `Remote MCP Endpoint : ${DEFAULT_ORIGIN}/api/v1/mcp`,
    `Local Skill Folder  : ${skillSrc}`,
    `Local MCP Launcher  : ${launcher}`,
    `Node Executable     : ${nodeBin}`,
    '',
    '1. Install the Agent Skill (contains SKILL.md + references/)',
    `   Codex       : ipcrazy-mcp --install-skill codex   -> ${targets.codex}`,
    `   Claude Code : ipcrazy-mcp --install-skill claude  -> ${targets.claude}`,
    `   Cursor      : ipcrazy-mcp --install-skill cursor  -> ${targets.cursor}`,
    `   Universal   : ipcrazy-mcp --install-skill agents  -> ${targets.agents}`,
    '',
    '2. Register the local stdio MCP server',
    '   Codex (~/.codex/config.toml):',
    '   [mcp_servers.ipcrazy]',
    `   command = "${nodeBin}"`,
    `   args = ["${launcher}"]`,
    '   env_vars = ["IPCRAZY_API_ORIGIN", "IPCRAZY_API_KEY"]',
    '',
    '   Claude Code:',
    `   claude mcp add --scope user --transport stdio ipcrazy -- "${nodeBin}" "${launcher}"`,
    '',
    '   Cursor (~/.cursor/mcp.json):',
    '   {',
    '     "mcpServers": {',
    '       "ipcrazy": {',
    `         "command": "${nodeBin}",`,
    `         "args": ["${launcher}"],`,
    '         "env": {',
    `           "IPCRAZY_API_ORIGIN": "${DEFAULT_ORIGIN}",`,
    '           "IPCRAZY_API_KEY": "${env:IPCRAZY_API_KEY}"',
    '         }',
    '       }',
    '     }',
    '   }',
    '',
    '3. Configure account access locally (NEVER paste keys into chat)',
    `   IPCRAZY_API_ORIGIN=${DEFAULT_ORIGIN}`,
    '   IPCRAZY_API_KEY=ipc_live_<your-account-api-key>',
    '   Manage keys at: https://ipcrazy.com/dashboard/api-keys',
    '',
    '4. Alternative: Zero-install Remote Streamable HTTP MCP',
    `   URL    : ${DEFAULT_ORIGIN}/api/v1/mcp`,
    '   Header : Authorization: Bearer <IPCRAZY_API_KEY>',
    '',
  ].join('\n');
}

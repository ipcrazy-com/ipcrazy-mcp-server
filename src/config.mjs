export const DEFAULT_ORIGIN = 'https://ipcrazy.com';

/**
 * Validates and normalizes IPCRAZY_API_ORIGIN.
 * Only allows HTTPS origins (or http://localhost / http://127.0.0.1 for local testing).
 * Strips any path segments so callers never double-append /api/v1.
 */
export function normalizeOrigin(raw) {
  const value = (raw || DEFAULT_ORIGIN).trim();
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(
      `Invalid IPCRAZY_API_ORIGIN "${value}". Expected an HTTPS origin such as ${DEFAULT_ORIGIN}.`
    );
  }
  if (parsed.username || parsed.password) {
    throw new Error('IPCRAZY_API_ORIGIN must not contain credentials.');
  }
  const isLocal =
    parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(isLocal && parsed.protocol === 'http:')) {
    throw new Error(
      `IPCRAZY_API_ORIGIN must use https:// (got ${parsed.protocol}).`
    );
  }
  return parsed.origin;
}

export function resolveRuntimeConfig(env = process.env) {
  const origin = normalizeOrigin(env.IPCRAZY_API_ORIGIN);
  const apiKey = (env.IPCRAZY_API_KEY || '').trim();
  return {
    origin,
    mcpUrl: `${origin}/api/v1/mcp`,
    apiKey,
    hasApiKey: apiKey.length > 0,
  };
}

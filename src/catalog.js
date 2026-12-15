/**
 * Live Apify Store MCP Actor catalog and client config generator.
 * Lists only live, publicly available Actors under openfield.liam.
 */

export const APIFY_AUTHOR = 'openfield.liam';
export const APIFY_STORE_PROFILE_URL = 'https://apify.com/openfield.liam';
export const APIFY_MCP_BASE_URL = 'https://mcp.apify.com/';
export const DEFAULT_SERVER_NAME = 'vertrilab-public-data';
export const DEFAULT_TOKEN_PLACEHOLDER = 'YOUR_APIFY_API_TOKEN';

/**
 * Verified catalog of the 5 currently live public Apify Store Actors.
 * Each entry exposes exact Store URL, Pay-Per-Event pricing, and data scope.
 */
export const ACTORS = Object.freeze([
  Object.freeze({
    slug: 'austin-tx-commercial-permits-feed',
    actorId: `${APIFY_AUTHOR}/austin-tx-commercial-permits-feed`,
    aliases: Object.freeze(['austin', 'permits', 'austin-permits', 'soda']),
    name: 'Austin TX Commercial Permits Feed',
    category: 'public-data',
    url: 'https://apify.com/openfield.liam/austin-tx-commercial-permits-feed',
    pricing: Object.freeze({
      model: 'pay-per-event',
      priceUsd: 0.005,
      unit: 'permit',
      display: '$0.005/permit'
    }),
    source: 'City of Austin SODA 3syk-w9eu',
    requiresSourceApiKey: false,
    description:
      'Commercial construction permits issued in Austin, TX via the official City of Austin Open Data SODA API (3syk-w9eu) with valuation resolution and trade-category classification.'
  }),
  Object.freeze({
    slug: 'wcag-accessibility-conversion-auditor',
    actorId: `${APIFY_AUTHOR}/wcag-accessibility-conversion-auditor`,
    aliases: Object.freeze(['wcag', 'a11y', 'accessibility']),
    name: 'WCAG Accessibility & Conversion Auditor',
    category: 'web-audit',
    url: 'https://apify.com/openfield.liam/wcag-accessibility-conversion-auditor',
    pricing: Object.freeze({
      model: 'pay-per-event',
      priceUsd: 0.02,
      unit: 'page',
      display: '$0.02/page'
    }),
    source: 'WCAG 2.2 + conversion audit',
    requiresSourceApiKey: false,
    description:
      'Audits public web pages for WCAG 2.2 structural accessibility and conversion readiness using deterministic DOM inspection and prioritized fix output.'
  }),
  Object.freeze({
    slug: 'sec-edgar-insider-form4-feed',
    actorId: `${APIFY_AUTHOR}/sec-edgar-insider-form4-feed`,
    aliases: Object.freeze(['sec', 'edgar', 'form4', 'sec-edgar']),
    name: 'SEC EDGAR Insider Form 4 Feed',
    category: 'public-data',
    url: 'https://apify.com/openfield.liam/sec-edgar-insider-form4-feed',
    pricing: Object.freeze({
      model: 'pay-per-event',
      priceUsd: 0.01,
      unit: 'transaction',
      display: '$0.01/transaction'
    }),
    source: 'SEC EDGAR Form 4',
    requiresSourceApiKey: false,
    description:
      'Structured U.S. SEC EDGAR Form 4 insider trading filings parsed into flat records for officers, directors, and 10% owners with zero SEC API key required.'
  }),
  Object.freeze({
    slug: 'us-fda-recalls-enforcement-feed',
    actorId: `${APIFY_AUTHOR}/us-fda-recalls-enforcement-feed`,
    aliases: Object.freeze(['fda', 'openfda', 'recalls', 'fda-recalls']),
    name: 'US FDA Recalls & Enforcement Feed',
    category: 'public-data',
    url: 'https://apify.com/openfield.liam/us-fda-recalls-enforcement-feed',
    pricing: Object.freeze({
      model: 'pay-per-event',
      priceUsd: 0.005,
      unit: 'recall',
      display: '$0.005/recall'
    }),
    source: 'openFDA food/drug/device recalls',
    requiresSourceApiKey: false,
    description:
      'Live U.S. FDA recall and enforcement reports across food, drug, and medical device categories via the official openFDA API.'
  }),
  Object.freeze({
    slug: 'landing-page-cro-speed-auditor',
    actorId: `${APIFY_AUTHOR}/landing-page-cro-speed-auditor`,
    aliases: Object.freeze(['cro', 'speed', 'landing-page', 'cro-speed']),
    name: 'Landing Page CRO & Speed Auditor',
    category: 'web-audit',
    url: 'https://apify.com/openfield.liam/landing-page-cro-speed-auditor',
    pricing: Object.freeze({
      model: 'pay-per-event',
      priceUsd: 0.02,
      unit: 'page',
      display: '$0.02/page'
    }),
    source: 'CRO + mobile speed audit',
    requiresSourceApiKey: false,
    description:
      'Inspects public landing pages for conversion friction, mobile viewport readiness, render-blocking scripts, and Core Web Vitals speed signals.'
  })
]);

const ACTOR_LOOKUP = new Map();
for (const actor of ACTORS) {
  ACTOR_LOOKUP.set(actor.slug.toLowerCase(), actor);
  ACTOR_LOOKUP.set(actor.actorId.toLowerCase(), actor);
  for (const alias of actor.aliases) {
    ACTOR_LOOKUP.set(alias.toLowerCase(), actor);
  }
}

const CLIENT_ALIASES = new Map([
  ['claude-desktop', 'claude-desktop'],
  ['claude_desktop', 'claude-desktop'],
  ['claude', 'claude-desktop'],
  ['cursor', 'cursor'],
  ['antigravity', 'antigravity'],
  ['mcp_config', 'antigravity'],
  ['mcp-json', 'mcp-json'],
  ['mcp.json', 'mcp-json'],
  ['mcp', 'mcp-json'],
  ['generic', 'mcp-json']
]);

export const SUPPORTED_CLIENTS = Object.freeze([
  'claude-desktop',
  'cursor',
  'antigravity',
  'mcp-json'
]);

/**
 * Resolves a list or comma-separated string of actor slugs/aliases into catalog entries.
 * Defaults to all 5 live Actors when empty, null, undefined, or 'all'.
 *
 * @param {string | string[] | null | undefined} actorSlugs
 * @returns {readonly object[]}
 */
export function resolveActors(actorSlugs) {
  if (actorSlugs === undefined || actorSlugs === null) {
    return ACTORS;
  }

  const rawTokens = Array.isArray(actorSlugs)
    ? actorSlugs.flatMap((entry) => String(entry).split(','))
    : String(actorSlugs).split(',');

  const tokens = rawTokens.map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (tokens.length === 0 || (tokens.length === 1 && tokens[0] === 'all')) {
    return ACTORS;
  }

  const resolved = [];
  const seen = new Set();
  for (const token of tokens) {
    if (token === 'all') {
      for (const actor of ACTORS) {
        if (!seen.has(actor.slug)) {
          seen.add(actor.slug);
          resolved.push(actor);
        }
      }
      continue;
    }

    const match = ACTOR_LOOKUP.get(token);
    if (!match) {
      const validSlugs = ACTORS.map((a) => `${a.slug} (${a.aliases[0]})`).join(', ');
      throw new Error(`Unknown actor "${token}". Available actors: ${validSlugs}`);
    }
    if (!seen.has(match.slug)) {
      seen.add(match.slug);
      resolved.push(match);
    }
  }

  return resolved;
}

/**
 * Normalizes a client type string into one of SUPPORTED_CLIENTS.
 *
 * @param {string} [clientType='mcp-json']
 * @returns {'claude-desktop' | 'cursor' | 'antigravity' | 'mcp-json'}
 */
export function normalizeClientType(clientType = 'mcp-json') {
  const key = String(clientType || 'mcp-json').trim().toLowerCase();
  const normalized = CLIENT_ALIASES.get(key);
  if (!normalized) {
    throw new Error(
      `Unsupported clientType "${clientType}". Supported clients: ${SUPPORTED_CLIENTS.join(', ')}`
    );
  }
  return normalized;
}

/**
 * Builds the hosted Apify MCP Server URL for the selected Actors.
 *
 * @param {string | string[] | null | undefined} actorSlugs
 * @returns {string}
 */
export function buildApifyMcpUrl(actorSlugs) {
  const actors = resolveActors(actorSlugs);
  const actorIds = actors.map((actor) => actor.actorId).join(',');
  return `${APIFY_MCP_BASE_URL}?actors=${actorIds}`;
}

const CLIENT_ENTRY_BUILDERS = {
  'claude-desktop': (url, token) => ({
    command: 'npx',
    args: ['-y', 'mcp-remote', url, '--header', `Authorization: Bearer ${token}`]
  }),
  cursor: (url, token) => ({
    url,
    headers: {
      Authorization: `Bearer ${token}`
    }
  }),
  antigravity: (url, token) => ({
    serverUrl: url,
    headers: {
      Authorization: `Bearer ${token}`
    }
  }),
  'mcp-json': (url, token) => ({
    type: 'http',
    url,
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
};

/**
 * Generates a ready-to-paste MCP client configuration object pointing to Apify's
 * hosted MCP Server (`https://mcp.apify.com/?actors=...`).
 *
 * @param {string | string[] | null | undefined} actorSlugs
 * @param {string} [clientType='mcp-json']
 * @param {{ token?: string, serverName?: string }} [options={}]
 * @returns {{ mcpServers: Record<string, object> }}
 */
export function generateMcpConfig(actorSlugs, clientType = 'mcp-json', options = {}) {
  const normalizedClient = normalizeClientType(clientType);
  const url = buildApifyMcpUrl(actorSlugs);
  const token = options?.token ? String(options.token) : DEFAULT_TOKEN_PLACEHOLDER;
  const serverName = options?.serverName ? String(options.serverName) : DEFAULT_SERVER_NAME;
  const buildEntry = CLIENT_ENTRY_BUILDERS[normalizedClient];

  return {
    mcpServers: {
      [serverName]: buildEntry(url, token)
    }
  };
}

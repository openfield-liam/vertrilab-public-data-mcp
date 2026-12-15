import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { promisify } from 'node:util';
import {
  ACTORS,
  APIFY_MCP_BASE_URL,
  buildApifyMcpUrl,
  generateMcpConfig,
  resolveActors
} from '../src/catalog.js';

const execFileAsync = promisify(execFile);
const ROOT_DIR = resolve(dirname(new URL(import.meta.url).pathname), '..');
const CLI_PATH = resolve(ROOT_DIR, 'bin', 'cli.js');

function readRepoFile(relPath) {
  return readFileSync(resolve(ROOT_DIR, relPath), 'utf8');
}

async function runCli(args) {
  return execFileAsync(process.execPath, [CLI_PATH, ...args], { cwd: ROOT_DIR });
}

test('package.json has zero runtime dependencies and exact metadata', () => {
  const pkg = JSON.parse(readRepoFile('package.json'));
  assert.equal(pkg.name, 'vertrilab-public-data-mcp');
  assert.equal(pkg.version, '1.0.0');
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.license, 'MIT');
  assert.deepEqual(pkg.bin, { 'vertrilab-mcp-config': './bin/cli.js' });
  assert.equal(pkg.dependencies, undefined);
});

test('LICENSE contains MIT copyright for Liam Olse', () => {
  const license = readRepoFile('LICENSE');
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright \(c\) 2026 Liam Olse/);
});

test('catalog contains exact 5 live Apify Store Actors with verified URLs and pricing', () => {
  assert.equal(ACTORS.length, 5);

  const expected = new Map([
    [
      'austin-tx-commercial-permits-feed',
      {
        url: 'https://apify.com/openfield.liam/austin-tx-commercial-permits-feed',
        display: '$0.005/permit'
      }
    ],
    [
      'wcag-accessibility-conversion-auditor',
      {
        url: 'https://apify.com/openfield.liam/wcag-accessibility-conversion-auditor',
        display: '$0.02/page'
      }
    ],
    [
      'sec-edgar-insider-form4-feed',
      {
        url: 'https://apify.com/openfield.liam/sec-edgar-insider-form4-feed',
        display: '$0.01/transaction'
      }
    ],
    [
      'us-fda-recalls-enforcement-feed',
      {
        url: 'https://apify.com/openfield.liam/us-fda-recalls-enforcement-feed',
        display: '$0.005/recall'
      }
    ],
    [
      'landing-page-cro-speed-auditor',
      {
        url: 'https://apify.com/openfield.liam/landing-page-cro-speed-auditor',
        display: '$0.02/page'
      }
    ]
  ]);

  for (const actor of ACTORS) {
    const spec = expected.get(actor.slug);
    assert.ok(spec, `Unexpected actor slug: ${actor.slug}`);
    assert.equal(actor.url, spec.url);
    assert.equal(actor.pricing.display, spec.display);
    assert.equal(actor.actorId, `openfield.liam/${actor.slug}`);
  }
});

test('resolveActors and buildApifyMcpUrl handle aliases, full slugs, deduplication, and errors', () => {
  const all = resolveActors();
  assert.equal(all.length, 5);

  const subset = resolveActors('sec, fda, cro, sec');
  assert.deepEqual(
    subset.map((a) => a.slug),
    [
      'sec-edgar-insider-form4-feed',
      'us-fda-recalls-enforcement-feed',
      'landing-page-cro-speed-auditor'
    ]
  );

  const prefixed = resolveActors(['openfield.liam/austin-tx-commercial-permits-feed']);
  assert.equal(prefixed.length, 1);
  assert.equal(prefixed[0].slug, 'austin-tx-commercial-permits-feed');

  const mcpUrl = buildApifyMcpUrl('sec,fda,cro');
  assert.equal(
    mcpUrl,
    `${APIFY_MCP_BASE_URL}?actors=openfield.liam/sec-edgar-insider-form4-feed,openfield.liam/us-fda-recalls-enforcement-feed,openfield.liam/landing-page-cro-speed-auditor`
  );

  assert.throws(() => resolveActors('nonexistent-actor'), /Unknown actor/);
});

test('generateMcpConfig outputs valid JSON for Claude Desktop, Cursor, Antigravity, and mcp-json', () => {
  const expectedUrl =
    'https://mcp.apify.com/?actors=openfield.liam/sec-edgar-insider-form4-feed,openfield.liam/us-fda-recalls-enforcement-feed';

  const claude = generateMcpConfig(['sec', 'fda'], 'claude-desktop');
  assert.equal(claude.mcpServers['vertrilab-public-data'].command, 'npx');
  assert.ok(claude.mcpServers['vertrilab-public-data'].args.includes(expectedUrl));

  const cursor = generateMcpConfig('sec,fda', 'cursor');
  assert.equal(cursor.mcpServers['vertrilab-public-data'].url, expectedUrl);
  assert.match(cursor.mcpServers['vertrilab-public-data'].headers.Authorization, /^Bearer /);

  const antigravity = generateMcpConfig('sec,fda', 'antigravity');
  assert.equal(antigravity.mcpServers['vertrilab-public-data'].serverUrl, expectedUrl);
  assert.match(antigravity.mcpServers['vertrilab-public-data'].headers.Authorization, /^Bearer /);

  const mcpJson = generateMcpConfig('sec,fda', 'mcp-json');
  assert.equal(mcpJson.mcpServers['vertrilab-public-data'].type, 'http');
  assert.equal(mcpJson.mcpServers['vertrilab-public-data'].url, expectedUrl);

  assert.throws(() => generateMcpConfig('sec', 'unknown-client'), /Unsupported clientType/);
});

test('CLI list and config commands return expected outputs and error cleanly on bad input', async () => {
  const listRes = await runCli(['list']);
  for (const actor of ACTORS) {
    assert.ok(listRes.stdout.includes(actor.url), `Missing URL in list output: ${actor.url}`);
  }

  const listJsonRes = await runCli(['list', '--category', 'public-data', '--json']);
  const parsedList = JSON.parse(listJsonRes.stdout);
  assert.equal(parsedList.actors.length, 3);

  const configRes = await runCli(['config', '--actors', 'sec,fda,cro']);
  const parsedConfig = JSON.parse(configRes.stdout);
  assert.equal(
    parsedConfig.mcpServers['vertrilab-public-data'].url,
    'https://mcp.apify.com/?actors=openfield.liam/sec-edgar-insider-form4-feed,openfield.liam/us-fda-recalls-enforcement-feed,openfield.liam/landing-page-cro-speed-auditor'
  );

  const antigravityRes = await runCli([
    'config',
    '--actors=austin,wcag',
    '--client=antigravity'
  ]);
  const parsedAntigravity = JSON.parse(antigravityRes.stdout);
  assert.equal(
    parsedAntigravity.mcpServers['vertrilab-public-data'].serverUrl,
    'https://mcp.apify.com/?actors=openfield.liam/austin-tx-commercial-permits-feed,openfield.liam/wcag-accessibility-conversion-auditor'
  );

  await assert.rejects(() => runCli(['config', '--actors', 'invalid-slug']), (err) => {
    assert.equal(err.code, 1);
    return /Unknown actor/.test(err.stderr);
  });
});

test('README.md contains all 5 live Actor URLs, required ecosystem links, and exact AI disclosure', () => {
  const readme = readRepoFile('README.md');

  for (const actor of ACTORS) {
    assert.ok(readme.includes(actor.url), `README missing actor URL: ${actor.url}`);
    assert.ok(
      readme.includes(`https://mcp.apify.com/?actors=openfield.liam/${actor.slug}`),
      `README missing .mcp.json URL for ${actor.slug}`
    );
  }

  const requiredLinks = [
    'https://apify.com/openfield.liam',
    'https://vertrilab.com/demos/audit-widget.html',
    'https://vertrilab.com/',
    'https://contra.com/products/7xNSVHor-shopify-20-conversion-pdp-and-b2-b-quote-drawer-kit',
    'https://contra.com/products/NOpOrazg-cloudflare-edge-cro-scanner-and-serverless-intake-kit',
    'https://github.com/openfield-liam/vertrilab-web-audit-mcp'
  ];
  for (const link of requiredLinks) {
    assert.ok(readme.includes(link), `README missing required link: ${link}`);
  }

  assert.ok(
    readme.includes(
      'Built with AI-assisted engineering (Gemini 4 Neon) under human oversight by Liam Olse, Austin, TX.'
    ),
    'README missing exact AI disclosure line'
  );
});

#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ACTORS,
  APIFY_STORE_PROFILE_URL,
  SUPPORTED_CLIENTS,
  buildApifyMcpUrl,
  generateMcpConfig
} from '../src/catalog.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(resolve(__dirname, '..', 'package.json'), 'utf8'));

function printHelp() {
  const actorHints = ACTORS.map(
    (a) => `  - ${a.slug} (alias: ${a.aliases[0]}, ${a.pricing.display})`
  ).join('\n');

  console.log(`vertrilab-mcp-config v${PKG.version}
Generate ready-to-paste MCP configs for live Vertrilab public-data & web-audit Actors on Apify.

Usage:
  vertrilab-mcp-config list [--category <public-data|web-audit>] [--json]
  vertrilab-mcp-config config [--actors <slugs|aliases|all>] [--client <${SUPPORTED_CLIENTS.join('|')}>] [--token <token>] [--server-name <name>]
  vertrilab-mcp-config url [--actors <slugs|aliases|all>]
  vertrilab-mcp-config --help | --version

Live Actors (${APIFY_STORE_PROFILE_URL}):
${actorHints}

Examples:
  node bin/cli.js list
  node bin/cli.js config --actors sec,fda,cro
  node bin/cli.js config --actors sec,fda,cro --client antigravity
  node bin/cli.js config --actors austin,wcag --client claude-desktop`);
}

function parseFlags(args) {
  const flags = {};
  const positional = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg.startsWith('-')) {
      positional.push(arg);
      continue;
    }

    if (arg === '-h' || arg === '--help') {
      flags.help = true;
      continue;
    }
    if (arg === '-v' || arg === '--version') {
      flags.version = true;
      continue;
    }
    if (arg === '--json') {
      flags.json = true;
      continue;
    }
    if (arg === '--url-only') {
      flags.urlOnly = true;
      continue;
    }

    if (arg.startsWith('--')) {
      const eqIndex = arg.indexOf('=');
      if (eqIndex !== -1) {
        const key = arg.slice(2, eqIndex);
        flags[key] = arg.slice(eqIndex + 1);
      } else {
        const key = arg.slice(2);
        const next = args[i + 1];
        if (next === undefined || next.startsWith('-')) {
          throw new Error(`Flag "--${key}" requires a value.`);
        }
        flags[key] = next;
        i += 1;
      }
      continue;
    }

    throw new Error(`Unknown flag "${arg}". Run with --help for usage.`);
  }

  return { flags, positional };
}

function handleList(flags) {
  const validCategories = new Set(['public-data', 'web-audit']);
  let items = ACTORS;

  if (flags.category) {
    if (!validCategories.has(flags.category)) {
      throw new Error(
        `Unknown category "${flags.category}". Valid categories: public-data, web-audit.`
      );
    }
    items = ACTORS.filter((actor) => actor.category === flags.category);
  }

  if (flags.json) {
    console.log(JSON.stringify({ actors: items }, null, 2));
    return;
  }

  console.log(`Live Vertrilab Apify MCP Actors (${items.length} live):\n`);
  for (const actor of items) {
    console.log(`${actor.slug}  [alias: ${actor.aliases[0]}]`);
    console.log(`  Pricing : ${actor.pricing.display} (Pay-Per-Event)`);
    console.log(`  Source  : ${actor.source}`);
    console.log(`  Store   : ${actor.url}`);
    console.log(`  Details : ${actor.description}\n`);
  }
}

function handleConfig(flags, positional) {
  const actorInput = flags.actors ?? (positional.length > 0 ? positional : 'all');
  if (flags.urlOnly) {
    console.log(buildApifyMcpUrl(actorInput));
    return;
  }

  const clientType = flags.client || 'mcp-json';
  const config = generateMcpConfig(actorInput, clientType, {
    token: flags.token,
    serverName: flags['server-name'] || flags.serverName
  });
  console.log(JSON.stringify(config, null, 2));
}

function main(argv) {
  const [subcommand, ...rest] = argv;

  if (!subcommand || subcommand === 'help' || subcommand === '--help' || subcommand === '-h') {
    printHelp();
    return 0;
  }

  if (subcommand === '--version' || subcommand === '-v') {
    console.log(PKG.version);
    return 0;
  }

  const { flags, positional } = parseFlags(rest);
  if (flags.help) {
    printHelp();
    return 0;
  }
  if (flags.version) {
    console.log(PKG.version);
    return 0;
  }

  if (subcommand === 'list') {
    handleList(flags);
    return 0;
  }
  if (subcommand === 'config') {
    handleConfig(flags, positional);
    return 0;
  }
  if (subcommand === 'url') {
    const actorInput = flags.actors ?? (positional.length > 0 ? positional : 'all');
    console.log(buildApifyMcpUrl(actorInput));
    return 0;
  }

  throw new Error(`Unknown command "${subcommand}". Run with --help for usage.`);
}

try {
  const code = main(process.argv.slice(2));
  process.exitCode = code;
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}

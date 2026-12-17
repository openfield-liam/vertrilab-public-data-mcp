# vertrilab-public-data-mcp

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-openfield-liam-vertrilab-public-data-mcp-fe11b33c/badge.svg)](https://www.tensorblock.co/mcp/servers/github-openfield-liam-vertrilab-public-data-mcp-fe11b33c)

Zero-dependency Node.js (`>=20`) CLI, JavaScript catalog, and Model Context Protocol (MCP) config generator connecting developers and AI agents to official zero-key U.S. government APIs and technical web auditors via Apify's hosted MCP Server (`https://mcp.apify.com/`).

- **Zero runtime npm dependencies**: Pure Node.js ESM using built-in modules only.
- **Official zero-key data sources**: Query live City of Austin commercial permits, SEC EDGAR Form 4 insider filings, openFDA recalls, WCAG 2.2 accessibility checks, and CRO/speed audits through a single Apify MCP endpoint.
- **Pay-Per-Event pricing**: Only pay per item returned or page audited — no flat monthly subscriptions required.
- **Multi-client config generator**: Output ready-to-paste JSON for Claude Desktop, Cursor, Google Antigravity (`mcp_config.json`), and standard `.mcp.json`.

---

## Live Apify Store MCP Actors (5 Public)

Browse all live Actors at [https://apify.com/openfield.liam](https://apify.com/openfield.liam).

| Actor Slug | Alias | Pricing (Pay-Per-Event) | Data Source / Scope | Store URL |
|---|---|---|---|---|
| `austin-tx-commercial-permits-feed` | `austin` | `$0.005`/permit | City of Austin SODA `3syk-w9eu` | [View on Apify](https://apify.com/openfield.liam/austin-tx-commercial-permits-feed) |
| `wcag-accessibility-conversion-auditor` | `wcag` | `$0.02`/page | WCAG 2.2 + conversion audit | [View on Apify](https://apify.com/openfield.liam/wcag-accessibility-conversion-auditor) |
| `sec-edgar-insider-form4-feed` | `sec` | `$0.01`/transaction | SEC EDGAR Form 4 | [View on Apify](https://apify.com/openfield.liam/sec-edgar-insider-form4-feed) |
| `us-fda-recalls-enforcement-feed` | `fda` | `$0.005`/recall | openFDA food/drug/device recalls | [View on Apify](https://apify.com/openfield.liam/us-fda-recalls-enforcement-feed) |
| `landing-page-cro-speed-auditor` | `cro` | `$0.02`/page | CRO + mobile speed audit | [View on Apify](https://apify.com/openfield.liam/landing-page-cro-speed-auditor) |

---

## Quickstart CLI

Run directly with `npx` (Node.js `>=20`, no install needed):

```bash
npx -y vertrilab-public-data-mcp list
npx -y vertrilab-public-data-mcp config --actors sec,fda,cro
```

Or from a local clone:

```bash
node bin/cli.js list
node bin/cli.js config --actors sec,fda,cro
node bin/cli.js config --actors austin,wcag --client antigravity
node bin/cli.js config --actors all --client cursor
node bin/cli.js config --actors sec,fda --client claude-desktop
```

---

## Copy-Paste `.mcp.json` Blocks

Replace `YOUR_APIFY_API_TOKEN` with your Apify personal API token from Apify Console.

### All 5 Live Actors Combined

```json
{
  "mcpServers": {
    "vertrilab-public-data": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/austin-tx-commercial-permits-feed,openfield.liam/wcag-accessibility-conversion-auditor,openfield.liam/sec-edgar-insider-form4-feed,openfield.liam/us-fda-recalls-enforcement-feed,openfield.liam/landing-page-cro-speed-auditor",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 1. Austin TX Commercial Permits Feed (`$0.005`/permit)

```json
{
  "mcpServers": {
    "austin-commercial-permits": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/austin-tx-commercial-permits-feed",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 2. WCAG Accessibility & Conversion Auditor (`$0.02`/page)

```json
{
  "mcpServers": {
    "wcag-conversion-auditor": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/wcag-accessibility-conversion-auditor",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 3. SEC EDGAR Insider Form 4 Feed (`$0.01`/transaction)

```json
{
  "mcpServers": {
    "sec-edgar-form4": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/sec-edgar-insider-form4-feed",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 4. US FDA Recalls & Enforcement Feed (`$0.005`/recall)

```json
{
  "mcpServers": {
    "us-fda-recalls": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/us-fda-recalls-enforcement-feed",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 5. Landing Page CRO & Speed Auditor (`$0.02`/page)

```json
{
  "mcpServers": {
    "landing-page-cro-speed": {
      "type": "http",
      "url": "https://mcp.apify.com/?actors=openfield.liam/landing-page-cro-speed-auditor",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Client-Specific Formats (`antigravity`, `cursor`, `claude-desktop`)

- **Google Antigravity (`mcp_config.json`)**: `node bin/cli.js config --actors sec,fda,cro --client antigravity` (emits `"serverUrl"` + `"headers"`).
- **Cursor (`.cursor/mcp.json`)**: `node bin/cli.js config --actors sec,fda,cro --client cursor` (emits `"url"` + `"headers"`).
- **Claude Desktop (`claude_desktop_config.json`)**: `node bin/cli.js config --actors sec,fda,cro --client claude-desktop` (emits `npx -y mcp-remote` stdio bridge pointing to `https://mcp.apify.com/?actors=...`).

---

## Programmatic JavaScript API

```js
import { ACTORS, generateMcpConfig } from 'vertrilab-public-data-mcp';

console.log(ACTORS.map((a) => a.slug));

const antigravityConfig = generateMcpConfig(['sec', 'fda', 'cro'], 'antigravity');
console.log(JSON.stringify(antigravityConfig, null, 2));
```

---

## More Free Scanners, Previews & Starter Kits

- **Free Live Browser Scanner**: [https://vertrilab.com/demos/audit-widget.html](https://vertrilab.com/demos/audit-widget.html)
- **Done-for-You Conversion Previews**: [https://vertrilab.com/](https://vertrilab.com/)
- **Local Zero-Dep Scanner Repo**: [https://github.com/openfield-liam/vertrilab-web-audit-mcp](https://github.com/openfield-liam/vertrilab-web-audit-mcp)
- **Instant-Download Starter Kits on Contra**:
  - [$49 Shopify 2.0 Conversion PDP & B2B Quote Drawer Kit](https://contra.com/products/7xNSVHor-shopify-20-conversion-pdp-and-b2-b-quote-drawer-kit)
  - [$29 Cloudflare Edge CRO Scanner & Serverless Intake Kit](https://contra.com/products/NOpOrazg-cloudflare-edge-cro-scanner-and-serverless-intake-kit)

---

## Testing

```bash
npm test
```

Runs `node --test test/unit.test.js` to verify catalog metadata, URL generation, client config outputs, CLI commands, and documentation links.

## License & Attribution

MIT License. Copyright (c) 2026 Liam Olse. See [LICENSE](./LICENSE).

Built with AI-assisted engineering (Gemini 4 Neon) under human oversight by Liam Olse, Austin, TX.

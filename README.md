# citecheck-poly-mcp

[[https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp/badges/score.svg]](https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp)

A zero-dependency Node.js stdio [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server exposing three live research and market-data tools backed by free preview tiers and pay-per-call Base USDC [x402](https://www.x402.org/) endpoints.

## Tools

1. **`verify_academic_citations`**
   - Calls `POST https://vps.chuktaiwai.com/citecheck/api/free-check` to verify up to 3 academic citations or DOIs against Crossref and OpenAlex and flag fabricated references.
   - **Batch x402 upgrade (>3 citations):** `POST https://vps.chuktaiwai.com/x402-cite/api/v1/verify` (`0.05 USDC` on Base Mainnet `eip155:8453`, USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`).
2. **`get_hk_gov_tenders`**
   - Calls `GET https://vps.chuktaiwai.com/hk-tenders/api/feed` to query live Hong Kong SAR Government tender notices sourced from DATA.GOV.HK (supports `q` keyword filter and `limit` 1-15).
3. **`get_polymarket_spreads`**
   - Calls `GET https://vps.chuktaiwai.com/x402-poly/api/free-preview` to return read-only Polymarket top-3 bid-ask spread, liquidity, and orderbook anomaly statistics (informational market-structure statistics only; zero trading or financial advice).
   - **Full top-30 x402 upgrade:** `POST https://vps.chuktaiwai.com/x402-poly/api/v1/spreads` (`0.02 USDC` on Base Mainnet `eip155:8453`).

## Installation & Usage

Requires Node.js 18+ (zero external npm dependencies).

```bash
git clone [https://github.com/chuktaiwai/citecheck-poly-mcp.git](https://github.com/chuktaiwai/citecheck-poly-mcp.git)
cd citecheck-poly-mcp
node index.mjs
```

### MCP Client Configuration (Claude Desktop / Cursor / Windsurf)

```json
{
  "mcpServers": {
    "citecheck-poly-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/citecheck-poly-mcp/index.mjs"]
    }
  }
}
```

### Local Verification Test

```bash
npm test
```

## Glama MCP Server Listing

View `citecheck-poly-mcp` on [Glama MCP Servers](https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp) to:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

## License

MIT

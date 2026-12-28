# citecheck-poly-mcp

[[https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp/badges/score.svg]](https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-chuktaiwai-citecheck-poly-mcp-8da3cd9b/badge.svg)](https://www.tensorblock.co/mcp/servers/github-chuktaiwai-citecheck-poly-mcp-8da3cd9b)


A zero-dependency Node.js stdio [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server exposing three live research, public-procurement, and market-structure tools backed by free preview tiers, [RapidAPI Hub](https://rapidapi.com/) plans, and pay-per-call Base USDC [x402](https://www.x402.org/) endpoints.

## Quick Start (1-Line Install)

Requires Node.js 18+ (zero external npm dependencies).

```bash
npx -y github:chuktaiwai/citecheck-poly-mcp
```

### Claude Desktop / Cursor / Windsurf / Cline

Add this block to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, Windsurf `mcp_config.json`, or Cline MCP settings):

```json
{
  "mcpServers": {
    "citecheck-poly-mcp": {
      "command": "npx",
      "args": ["-y", "github:chuktaiwai/citecheck-poly-mcp"]
    }
  }
}
```

Or run via Docker:

```bash
docker build -t citecheck-poly-mcp .
docker run -i --rm citecheck-poly-mcp
```

## Tools & Live Monetized Endpoints

| MCP Tool | Free Preview Endpoint | Paid / High-Volume Upgrades |
| --- | --- | --- |
| **`verify_academic_citations`** | `POST https://vps.chuktaiwai.com/citecheck/api/free-check` (up to 3 DOIs/citations via Crossref + OpenAlex) | [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/citecheck-academic-doi-verifier) · [Web & Docs](https://vps.chuktaiwai.com/citecheck/) · x402 Batch: `POST https://vps.chuktaiwai.com/x402-cite/api/v1/verify` (`0.05 USDC` on Base `eip155:8453`) |
| **`get_hk_gov_tenders`** | `GET https://vps.chuktaiwai.com/hk-tenders/api/feed` (live Hong Kong SAR Government tender notices from DATA.GOV.HK; `q` filter, `limit` 1-15) | [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/hk-government-tenders-procurement-monitor) · [Web & Docs](https://vps.chuktaiwai.com/hk-tenders/) |
| **`get_polymarket_spreads`** | `GET https://vps.chuktaiwai.com/x402-poly/api/free-preview` (read-only Polymarket top-3 bid-ask spread & liquidity anomalies; informational only) | [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/poly-analytics-x402) · [Web & Docs](https://vps.chuktaiwai.com/x402-poly/) · x402 Top-30: `POST https://vps.chuktaiwai.com/x402-poly/api/v1/spreads` (`0.02 USDC` on Base `eip155:8453`) |

### Live RapidAPI Hub Pages

- **CiteCheck Academic DOI Verifier:** https://rapidapi.com/chuktaiwai/api/citecheck-academic-doi-verifier
- **HK Government Tenders & Procurement Monitor:** https://rapidapi.com/chuktaiwai/api/hk-government-tenders-procurement-monitor
- **Poly-Analytics x402:** https://rapidapi.com/chuktaiwai/api/poly-analytics-x402

### Live x402 & Discovery Endpoints

- **CiteCheck Web & API:** https://vps.chuktaiwai.com/citecheck/
- **HK Tenders Web & API:** https://vps.chuktaiwai.com/hk-tenders/
- **Poly-Analytics x402 Web & API:** https://vps.chuktaiwai.com/x402-poly/
- **x402 Discovery Manifest:** https://vps.chuktaiwai.com/.well-known/x402.json
- **Agent Discovery (`llms.txt`):** https://vps.chuktaiwai.com/llms.txt

Base Mainnet (`eip155:8453`) USDC contract: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`.

## Local Development & Verification

```bash
git clone https://github.com/chuktaiwai/citecheck-poly-mcp.git
cd citecheck-poly-mcp
node --check index.mjs
npm test
```

## Directory Listings

- [Glama MCP Servers](https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp)

## License

MIT

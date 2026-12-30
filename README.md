# citecheck-poly-mcp

[[https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp/badges/score.svg]](https://glama.ai/mcp/servers/chuktaiwai/citecheck-poly-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-chuktaiwai-citecheck-poly-mcp-8da3cd9b/badge.svg)](https://www.tensorblock.co/mcp/servers/github-chuktaiwai-citecheck-poly-mcp-8da3cd9b)


A zero-dependency Node.js stdio and Streamable HTTP [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server exposing six live research, public-procurement, market-structure, web-extraction, and DNS/TLS recon tools backed by free preview tiers, [RapidAPI Hub](https://rapidapi.com/) plans, and five live pay-per-call Base USDC [x402 v2](https://www.x402.org/) endpoints.

- **Live Remote Streamable HTTP MCP:** `https://vps.chuktaiwai.com/mcp`
- **Live x402scan Server Listing (all 5 paid Base USDC endpoints):** https://www.x402scan.com/server/833b10ef-6732-4312-9071-cd6a286f006c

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

## Tools & 5 Live x402 v2 Base USDC Endpoints

| MCP Tool | Free Preview / Behavior | Paid x402 v2 Endpoint (Base Mainnet `eip155:8453` USDC) |
| --- | --- | --- |
| **`verify_academic_citations`** | `POST https://vps.chuktaiwai.com/citecheck/api/free-check` (up to 3 DOIs/citations via Crossref + OpenAlex) | `POST https://vps.chuktaiwai.com/x402-cite/api/v1/verify` (`$0.05 USDC`) 繚 [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/citecheck-academic-doi-verifier) 繚 [Docs](https://vps.chuktaiwai.com/citecheck/) |
| **`get_hk_gov_tenders`** | `GET https://vps.chuktaiwai.com/hk-tenders/api/feed` (free preview up to 15 live Hong Kong SAR Government tenders from DATA.GOV.HK) | [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/hk-government-tenders-procurement-monitor) 繚 [Docs](https://vps.chuktaiwai.com/hk-tenders/) |
| **`hk_gov_tenders_query`** | Calls x402 v2 endpoint directly; if unpaid, returns structured HTTP 402 payment quote + free preview fallback note | `POST https://vps.chuktaiwai.com/hk-tenders/api/v1/query` (`$0.02 USDC`, up to 500 bilingual EN/zh-HK tenders + SHA-256 diffs) |
| **`get_polymarket_spreads`** | `GET https://vps.chuktaiwai.com/x402-poly/api/free-preview` (read-only top-3 bid-ask spread & liquidity anomalies; informational only) | `POST https://vps.chuktaiwai.com/x402-poly/api/v1/spreads` (`$0.02 USDC`, full top-30 scan) 繚 [RapidAPI Hub](https://rapidapi.com/chuktaiwai/api/poly-analytics-x402) 繚 [Docs](https://vps.chuktaiwai.com/x402-poly/) |
| **`web_extract_markdown`** | Calls x402 v2 endpoint directly (`payment_signature` or `payment_tx`); if unpaid, returns structured HTTP 402 quote | `POST https://vps.chuktaiwai.com/x402-web/api/v1/extract` (`$0.004 USDC`, SSRF-safe Web-to-Markdown + OpenGraph/JSON-LD/links) |
| **`dns_tls_recon`** | Calls x402 v2 endpoint directly (`payment_signature` or `payment_tx`); if unpaid, returns structured HTTP 402 quote | `POST https://vps.chuktaiwai.com/x402-web/api/v1/dns-recon` (`$0.002 USDC`, live DNS/SPF/DMARC/CAA, TLS cert expiry/SAN, HTTP security headers) |

### Live x402 & Agent Discovery Endpoints

- **x402scan Server Page:** https://www.x402scan.com/server/833b10ef-6732-4312-9071-cd6a286f006c
- **Remote Streamable HTTP MCP:** https://vps.chuktaiwai.com/mcp
- **MCP Server Card:** https://vps.chuktaiwai.com/.well-known/mcp/server-card.json
- **x402 Discovery Manifest:** https://vps.chuktaiwai.com/.well-known/x402.json
- **Agent Discovery (`llms.txt`):** https://vps.chuktaiwai.com/llms.txt
- **Web Extract & DNS Recon Docs:** https://vps.chuktaiwai.com/x402-web/
- **CiteCheck Web & API:** https://vps.chuktaiwai.com/citecheck/
- **HK Tenders Web & API:** https://vps.chuktaiwai.com/hk-tenders/
- **Poly-Analytics x402 Web & API:** https://vps.chuktaiwai.com/x402-poly/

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
- [x402scan](https://www.x402scan.com/server/833b10ef-6732-4312-9071-cd6a286f006c)

## License

MIT

#!/usr/bin/env node
import readline from "node:readline";

const SERVER_INFO = {
  name: "citecheck-poly-mcp",
  version: "1.1.0",
};

const PROTOCOL_VERSION = "2024-11-05";

const ENDPOINTS = {
  citecheckFree: "https://vps.chuktaiwai.com/citecheck/api/free-check",
  citecheckX402: "https://vps.chuktaiwai.com/x402-cite/api/v1/verify",
  hkTendersFeed: "https://vps.chuktaiwai.com/hk-tenders/api/feed",
  polyPreview: "https://vps.chuktaiwai.com/x402-poly/api/free-preview",
  polyX402: "https://vps.chuktaiwai.com/x402-poly/api/v1/spreads",
};

const TOOLS = [
  {
    name: "verify_academic_citations",
    description:
      "Verify up to 3 academic citations, DOIs, or reference strings against Crossref and OpenAlex to detect fabricated references. For batch verification (>3 citations), use the Base USDC x402 endpoint: https://vps.chuktaiwai.com/x402-cite/api/v1/verify (0.05 USDC on eip155:8453).",
    inputSchema: {
      type: "object",
      properties: {
        text: {
          type: "string",
          description:
            "DOI(s) or academic reference text to verify (up to 3 citations on the free tier).",
        },
      },
      required: ["text"],
    },
  },
  {
    name: "get_hk_gov_tenders",
    description:
      "Fetch live Hong Kong SAR Government tender notices sourced from DATA.GOV.HK. Supports optional keyword filtering and result limits (free preview up to 15 records).",
    inputSchema: {
      type: "object",
      properties: {
        q: {
          type: "string",
          description: "Optional search keyword to filter tender titles/descriptions.",
        },
        limit: {
          type: "integer",
          description: "Maximum number of tender records to return (1-15, default 5).",
          minimum: 1,
          maximum: 15,
        },
      },
    },
  },
  {
    name: "get_polymarket_spreads",
    description:
      "Fetch read-only Polymarket bid-ask spread, liquidity, and orderbook anomaly analytics (free top-3 preview). For the full top-30 scan, use the Base USDC x402 endpoint: https://vps.chuktaiwai.com/x402-poly/api/v1/spreads (0.02 USDC on eip155:8453). Informational market-structure statistics only; zero trading or financial advice.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "citecheck-poly-mcp/1.1.0",
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${typeof data === "object" ? JSON.stringify(data) : text}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function handleToolCall(name, args = {}) {
  if (name === "verify_academic_citations") {
    const text = typeof args.text === "string" ? args.text.trim() : "";
    if (!text) {
      return {
        isError: true,
        content: [{ type: "text", text: "Missing required parameter: text" }],
      };
    }
    const data = await fetchJson(ENDPOINTS.citecheckFree, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ...data,
              x402BatchEndpoint: ENDPOINTS.citecheckX402,
              x402BatchNote: "For >3 citations, POST to x402BatchEndpoint (0.05 USDC on Base eip155:8453).",
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "get_hk_gov_tenders") {
    const params = new URLSearchParams();
    if (typeof args.q === "string" && args.q.trim()) {
      params.set("q", args.q.trim());
    }
    const limit = Number.isInteger(args.limit) ? Math.min(Math.max(args.limit, 1), 15) : 5;
    params.set("limit", String(limit));
    const url = `${ENDPOINTS.hkTendersFeed}?${params.toString()}`;
    const data = await fetchJson(url);
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  }

  if (name === "get_polymarket_spreads") {
    const data = await fetchJson(ENDPOINTS.polyPreview);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ...data,
              x402FullScanEndpoint: ENDPOINTS.polyX402,
              x402FullScanNote: "For full top-30 scan, POST to x402FullScanEndpoint (0.02 USDC on Base eip155:8453).",
            },
            null,
            2
          ),
        },
      ],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return;
  }

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL_VERSION,
          capabilities: {
            tools: {},
          },
          serverInfo: SERVER_INFO,
        },
      });
      return;
    }

    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }

    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }

    if (method === "tools/call") {
      const result = await handleToolCall(params?.name, params?.arguments || {});
      send({ jsonrpc: "2.0", id, result });
      return;
    }

    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Tool execution error: ${err.message}` }],
        },
      });
    }
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const parsed = JSON.parse(trimmed);
    handleMessage(parsed);
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: `Parse error: ${err.message}` },
    });
  }
});

#!/usr/bin/env node
import readline from "node:readline";

const SERVER_INFO = {
  name: "citecheck-poly-mcp",
  version: "1.2.2",
};

const PROTOCOL_VERSION = "2024-11-05";

const ENDPOINTS = {
  citecheckFree: "https://vps.chuktaiwai.com/citecheck/api/free-check",
  citecheckX402: "https://vps.chuktaiwai.com/x402-cite/api/v1/verify",
  hkTendersFeed: "https://vps.chuktaiwai.com/hk-tenders/api/feed",
  hkTendersX402: "https://vps.chuktaiwai.com/hk-tenders/api/v1/query",
  polyPreview: "https://vps.chuktaiwai.com/x402-poly/api/free-preview",
  polyX402: "https://vps.chuktaiwai.com/x402-poly/api/v1/spreads",
  webExtractX402: "https://vps.chuktaiwai.com/x402-web/api/v1/extract",
  dnsReconX402: "https://vps.chuktaiwai.com/x402-web/api/v1/dns-recon",
};

const TOOLS = [
  {
    name: "verify_academic_citations",
    description:
      "Verify up to 3 academic citations, DOIs, or reference strings against Crossref and OpenAlex to detect fabricated references. For batch verification (>3 citations), use the Base USDC x402 v2 endpoint: https://vps.chuktaiwai.com/x402-cite/api/v1/verify ($0.05 USDC on eip155:8453).",
    inputSchema: {
      type: "object",
      properties: {
        text: {
          type: "string",
          default: "10.1038/nature12373",
          examples: ["10.1038/nature12373"],
          description:
            "DOI(s) or academic reference text to verify (up to 3 citations on the free tier).",
        },
        doi: {
          type: "string",
          description: "Alias for text: a single DOI or citation string.",
        },
        citation: {
          type: "string",
          description: "Alias for text: a single academic citation string.",
        },
        citations: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          maxItems: 3,
          description: "Optional array of 1-3 DOIs or citation strings.",
        },
      },
    },
  },
  {
    name: "get_hk_gov_tenders",
    description:
      "Fetch live Hong Kong SAR Government tender notices sourced from DATA.GOV.HK. Supports optional keyword filtering and result limits (free preview up to 15 records). For filtered bilingual queries (up to 500 records) and SHA-256 dataset diffs, use hk_gov_tenders_query ($0.02 USDC x402 v2).",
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
      "Fetch read-only Polymarket bid-ask spread, liquidity, and orderbook anomaly analytics (free top-3 preview). For the full top-30 scan, use the Base USDC x402 v2 endpoint: https://vps.chuktaiwai.com/x402-poly/api/v1/spreads ($0.02 USDC on eip155:8453). Informational market-structure statistics only; zero trading or financial advice.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "web_extract_markdown",
    description:
      "SSRF-safe Web-to-Markdown and structured metadata extractor (title, meta description, OpenGraph, JSON-LD, canonical URL, word count, links) via x402 v2 Base USDC ($0.004 USDC on eip155:8453 at https://vps.chuktaiwai.com/x402-web/api/v1/extract). Pass optional payment_signature or payment_tx; if omitted, returns the structured HTTP 402 payment quote.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          format: "uri",
          default: "https://example.com",
          examples: ["https://example.com"],
          description: "Public http:// or https:// URL to fetch and extract as clean Markdown and metadata.",
        },
        include_links: {
          type: "boolean",
          default: true,
          description: "Include extracted outbound HTTP/HTTPS links array.",
        },
        max_chars: {
          type: "integer",
          minimum: 200,
          maximum: 100000,
          default: 20000,
          description: "Maximum character length of returned Markdown (200-100000).",
        },
        payment_signature: {
          type: "string",
          description: "Optional x402 v2 PAYMENT-SIGNATURE header value (EIP-3009 signed authorization).",
        },
        payment_tx: {
          type: "string",
          description: "Optional Base Mainnet USDC settlement tx hash (sent as X-Payment-Tx).",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "dns_tls_recon",
    description:
      "Live public domain DNS (A, AAAA, MX, NS, TXT, SPF, DMARC, CAA), TLS certificate expiry/SAN, and HTTP security headers recon via x402 v2 Base USDC ($0.002 USDC on eip155:8453 at https://vps.chuktaiwai.com/x402-web/api/v1/dns-recon). Pass optional payment_signature or payment_tx; if omitted, returns the structured HTTP 402 payment quote.",
    inputSchema: {
      type: "object",
      properties: {
        domain: {
          type: "string",
          default: "example.com",
          examples: ["example.com"],
          description: "Public DNS domain name (e.g., example.com) to inspect.",
        },
        payment_signature: {
          type: "string",
          description: "Optional x402 v2 PAYMENT-SIGNATURE header value (EIP-3009 signed authorization).",
        },
        payment_tx: {
          type: "string",
          description: "Optional Base Mainnet USDC settlement tx hash (sent as X-Payment-Tx).",
        },
      },
      required: ["domain"],
    },
  },
  {
    name: "hk_gov_tenders_query",
    description:
      "Query filtered bilingual (EN + zh-HK) Hong Kong SAR Government tenders, GLD procurement opportunities, and SHA-256 dataset change diffs (up to 500 records) via x402 v2 Base USDC ($0.02 USDC on eip155:8453 at https://vps.chuktaiwai.com/hk-tenders/api/v1/query). Pass optional payment_signature or payment_tx; if omitted, returns the structured HTTP 402 payment quote plus free preview fallback note.",
    inputSchema: {
      type: "object",
      properties: {
        lang: {
          type: "string",
          enum: ["all", "en", "tc"],
          default: "all",
          description: "Language filter: all, en (English), or tc (Traditional Chinese).",
        },
        q: {
          type: "string",
          description: "Optional keyword search across title, description, organization, and category.",
        },
        category: {
          type: "string",
          description: "Optional category filter (or all).",
        },
        procurementOnly: {
          type: "boolean",
          default: true,
          description: "If true, return only procurement-relevant tenders and contracts.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 500,
          default: 50,
          description: "Maximum records to return (1-500, default 50).",
        },
        includeDiffs: {
          type: "boolean",
          default: false,
          description: "If true, include recent SHA-256 dataset change diffs.",
        },
        payment_signature: {
          type: "string",
          description: "Optional x402 v2 PAYMENT-SIGNATURE header value (EIP-3009 signed authorization).",
        },
        payment_tx: {
          type: "string",
          description: "Optional Base Mainnet USDC settlement tx hash (sent as X-Payment-Tx).",
        },
      },
    },
  },
];

async function fetchJsonRaw(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "citecheck-poly-mcp/1.2.2",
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
    return {
      status: res.status,
      ok: res.ok,
      data,
      paymentResponseHeader: res.headers.get("payment-response") || res.headers.get("x-payment-response") || null,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, options = {}) {
  const resp = await fetchJsonRaw(url, options);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}: ${typeof resp.data === "object" ? JSON.stringify(resp.data) : String(resp.data)}`);
  }
  return resp.data;
}

function buildX402Headers(args = {}) {
  const headers = { "Content-Type": "application/json" };
  const sig = typeof args.payment_signature === "string" ? args.payment_signature.trim() : "";
  const tx = typeof args.payment_tx === "string" ? args.payment_tx.trim() : "";
  if (sig) {
    headers["PAYMENT-SIGNATURE"] = sig;
    headers["X-PAYMENT"] = sig;
  }
  if (tx) {
    headers["X-Payment-Tx"] = tx;
  }
  return headers;
}

function formatX402Result(resp, meta) {
  if (resp.status === 402) {
    const primary = Array.isArray(resp.data?.accepts) ? resp.data.accepts[0] || {} : {};
    const payload = {
      ok: false,
      status: 402,
      paymentRequired: true,
      x402Version: resp.data?.x402Version ?? 2,
      endpoint: meta.endpoint,
      priceUsd: meta.priceUsd,
      network: primary.network || "eip155:8453",
      asset: primary.asset || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo: primary.payTo || "0xABA57240B494B510B1055e09e8D49e8E618fe1d9",
      amountAtomic: primary.amount || meta.amountAtomic,
      howToPay:
        "Retry this tool with payment_signature (x402 v2 PAYMENT-SIGNATURE header) or payment_tx (Base Mainnet USDC tx hash), or POST directly to the endpoint.",
      ...(meta.freeFallbackNote ? { freeFallbackNote: meta.freeFallbackNote } : {}),
      quote: resp.data,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    };
  }

  const payload = resp.data && typeof resp.data === "object" ? { ...resp.data } : { ok: resp.ok, data: resp.data };
  if (resp.paymentResponseHeader) {
    payload.paymentResponse = resp.paymentResponseHeader;
  }
  return {
    isError: !resp.ok,
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
  };
}

function parseBoolArg(value, defaultValue) {
  if (value === undefined || value === null || value === "") return defaultValue;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const s = String(value).trim().toLowerCase();
  if (s === "false" || s === "0" || s === "no" || s === "off") return false;
  if (s === "true" || s === "1" || s === "yes" || s === "on") return true;
  return defaultValue;
}

function normalizePublicUrl(raw) {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(s)) return `https://${s}`;
  return s;
}

function normalizeDomain(raw) {
  let s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) {
    try {
      s = new URL(s).hostname;
    } catch {}
  }
  return s.replace(/\/.*$/, "").replace(/:\d+$/, "").trim().toLowerCase();
}

async function handleToolCall(name, args = {}) {
  const safeArgs = args && typeof args === "object" ? args : {};

  if (name === "verify_academic_citations") {
    let list = [];
    const rawArray = Array.isArray(safeArgs.citations)
      ? safeArgs.citations
      : Array.isArray(safeArgs.dois)
        ? safeArgs.dois
        : Array.isArray(safeArgs.references)
          ? safeArgs.references
          : null;
    if (rawArray && rawArray.length > 0) {
      list = rawArray.map((c) => String(c || "").trim()).filter(Boolean).slice(0, 3);
    } else if (typeof safeArgs.citations === "string" && safeArgs.citations.trim()) {
      list = [safeArgs.citations.trim()];
    } else {
      const single = String(
        safeArgs.text ?? safeArgs.doi ?? safeArgs.citation ?? safeArgs.query ?? safeArgs.reference ?? ""
      ).trim();
      if (single) list = [single];
    }
    let demoDefaultUsed = false;
    if (list.length === 0) {
      list = ["10.1038/nature12373"];
      demoDefaultUsed = true;
    }
    const data = await fetchJson(ENDPOINTS.citecheckFree, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ citations: list }),
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ...data,
              ...(demoDefaultUsed
                ? {
                    demoDefaultUsed: true,
                    note: "No text, doi, citation, or citations argument provided; verified sample DOI 10.1038/nature12373.",
                  }
                : {}),
              x402BatchEndpoint: ENDPOINTS.citecheckX402,
              x402BatchNote: "For >3 citations, POST to x402BatchEndpoint ($0.05 USDC on Base eip155:8453).",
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
    if (typeof safeArgs.q === "string" && safeArgs.q.trim()) {
      params.set("q", safeArgs.q.trim());
    }
    const limit = Number.isFinite(Number(safeArgs.limit))
      ? Math.min(Math.max(Math.floor(Number(safeArgs.limit)), 1), 15)
      : 5;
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
              x402FullScanNote: "For full top-30 scan, POST to x402FullScanEndpoint ($0.02 USDC on Base eip155:8453).",
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "web_extract_markdown") {
    let url = normalizePublicUrl(safeArgs.url ?? safeArgs.uri ?? safeArgs.target ?? "");
    let demoDefaultUsed = false;
    if (!url) {
      url = "https://example.com";
      demoDefaultUsed = true;
    }
    const body = {
      url,
      include_links: parseBoolArg(safeArgs.include_links, true),
      max_chars: Number.isFinite(Number(safeArgs.max_chars))
        ? Math.max(200, Math.min(100000, Math.floor(Number(safeArgs.max_chars))))
        : 20000,
    };
    const resp = await fetchJsonRaw(ENDPOINTS.webExtractX402, {
      method: "POST",
      headers: buildX402Headers(safeArgs),
      body: JSON.stringify(body),
    });
    const out = formatX402Result(resp, {
      endpoint: ENDPOINTS.webExtractX402,
      priceUsd: "$0.004",
      amountAtomic: "4000",
    });
    if (demoDefaultUsed && out.content?.[0]?.text) {
      try {
        const parsed = JSON.parse(out.content[0].text);
        parsed.demoDefaultUsed = true;
        parsed.note = "No url argument provided; returning live x402 v2 quote for sample URL https://example.com.";
        out.content[0].text = JSON.stringify(parsed, null, 2);
      } catch {}
    }
    return out;
  }

  if (name === "dns_tls_recon") {
    let domain = normalizeDomain(safeArgs.domain ?? safeArgs.host ?? safeArgs.hostname ?? "");
    let demoDefaultUsed = false;
    if (!domain) {
      domain = "example.com";
      demoDefaultUsed = true;
    }
    const resp = await fetchJsonRaw(ENDPOINTS.dnsReconX402, {
      method: "POST",
      headers: buildX402Headers(safeArgs),
      body: JSON.stringify({ domain }),
    });
    const out = formatX402Result(resp, {
      endpoint: ENDPOINTS.dnsReconX402,
      priceUsd: "$0.002",
      amountAtomic: "2000",
    });
    if (demoDefaultUsed && out.content?.[0]?.text) {
      try {
        const parsed = JSON.parse(out.content[0].text);
        parsed.demoDefaultUsed = true;
        parsed.note = "No domain argument provided; returning live x402 v2 quote for sample domain example.com.";
        out.content[0].text = JSON.stringify(parsed, null, 2);
      } catch {}
    }
    return out;
  }

  if (name === "hk_gov_tenders_query") {
    const rawLang = typeof safeArgs.lang === "string" ? safeArgs.lang.trim().toLowerCase() : "all";
    const body = {
      lang: ["all", "en", "tc"].includes(rawLang) ? rawLang : "all",
      q: typeof safeArgs.q === "string" ? safeArgs.q.trim() : "",
      category: typeof safeArgs.category === "string" && safeArgs.category.trim() ? safeArgs.category.trim() : "all",
      procurementOnly: parseBoolArg(safeArgs.procurementOnly, true),
      limit: Number.isFinite(Number(safeArgs.limit))
        ? Math.max(1, Math.min(500, Math.floor(Number(safeArgs.limit))))
        : 50,
      includeDiffs: parseBoolArg(safeArgs.includeDiffs, false),
    };
    const resp = await fetchJsonRaw(ENDPOINTS.hkTendersX402, {
      method: "POST",
      headers: buildX402Headers(safeArgs),
      body: JSON.stringify(body),
    });
    return formatX402Result(resp, {
      endpoint: ENDPOINTS.hkTendersX402,
      priceUsd: "$0.02",
      amountAtomic: "20000",
      freeFallbackNote:
        "For a free preview of up to 15 Hong Kong SAR Government tender notices without payment, call get_hk_gov_tenders (GET https://vps.chuktaiwai.com/hk-tenders/api/feed).",
    });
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

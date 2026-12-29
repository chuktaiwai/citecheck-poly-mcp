import { spawn } from "node:child_process";
import readline from "node:readline";

const proc = spawn(process.execPath, ["index.mjs"], { stdio: ["pipe", "pipe", "inherit"] });
const rl = readline.createInterface({ input: proc.stdout });

const pending = new Map();
rl.on("line", (line) => {
  const msg = JSON.parse(line);
  if (msg.id !== undefined && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

function rpc(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`Timeout on ${method}`)), 25000);
    pending.set(id, (msg) => {
      clearTimeout(t);
      resolve(msg);
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
}

try {
  const init = await rpc(1, "initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "test-client", version: "1.2.2" },
  });
  console.log("INIT_OK:", init.result.serverInfo.name, init.result.serverInfo.version);
  if (init.result.serverInfo.version !== "1.2.2") throw new Error("Expected version 1.2.2");

  const list = await rpc(2, "tools/list", {});
  const names = list.result.tools.map((t) => t.name);
  console.log("TOOLS_LIST:", names.join(", "));
  for (const required of [
    "verify_academic_citations",
    "get_hk_gov_tenders",
    "get_polymarket_spreads",
    "web_extract_markdown",
    "dns_tls_recon",
    "hk_gov_tenders_query",
  ]) {
    if (!names.includes(required)) throw new Error(`Missing tool: ${required}`);
  }

  const cite = await rpc(3, "tools/call", {
    name: "verify_academic_citations",
    arguments: { text: "10.1038/nature12373" },
  });
  const citeData = JSON.parse(cite.result.content[0].text);
  console.log("CITE_OK:", citeData.ok, "status=", citeData.results?.[0]?.status);
  if (!citeData.ok || citeData.results?.[0]?.status !== "VERIFIED") throw new Error("citecheck failed");

  const hk = await rpc(4, "tools/call", {
    name: "get_hk_gov_tenders",
    arguments: { q: "IT", limit: 2 },
  });
  const hkData = JSON.parse(hk.result.content[0].text);
  console.log("HK_OK:", hkData.ok, "total=", hkData.total_records, "returned=", hkData.returned_records);
  if (!hkData.ok || !hkData.returned_records) throw new Error("hk_tenders failed");

  const poly = await rpc(5, "tools/call", {
    name: "get_polymarket_spreads",
    arguments: {},
  });
  const polyData = JSON.parse(poly.result.content[0].text);
  console.log("POLY_OK:", polyData.ok, "returned=", polyData.returnedCount);
  if (!polyData.ok || !polyData.returnedCount) throw new Error("poly failed");

  const ext = await rpc(6, "tools/call", {
    name: "web_extract_markdown",
    arguments: { url: "https://example.com" },
  });
  const extData = JSON.parse(ext.result.content[0].text);
  console.log("WEB_EXTRACT_402:", extData.status, extData.priceUsd, extData.network, extData.amountAtomic);
  if (extData.status !== 402 || extData.amountAtomic !== "4000") throw new Error("web_extract_markdown 402 failed");

  const dns = await rpc(7, "tools/call", {
    name: "dns_tls_recon",
    arguments: { domain: "example.com" },
  });
  const dnsData = JSON.parse(dns.result.content[0].text);
  console.log("DNS_RECON_402:", dnsData.status, dnsData.priceUsd, dnsData.network, dnsData.amountAtomic);
  if (dnsData.status !== 402 || dnsData.amountAtomic !== "2000") throw new Error("dns_tls_recon 402 failed");

  const hkq = await rpc(8, "tools/call", {
    name: "hk_gov_tenders_query",
    arguments: { q: "IT", limit: 10 },
  });
  const hkqData = JSON.parse(hkq.result.content[0].text);
  console.log("HK_QUERY_402:", hkqData.status, hkqData.priceUsd, hkqData.network, hkqData.amountAtomic);
  if (hkqData.status !== 402 || hkqData.amountAtomic !== "20000") throw new Error("hk_gov_tenders_query 402 failed");

  const citeEmpty = await rpc(9, "tools/call", {
    name: "verify_academic_citations",
    arguments: {},
  });
  const citeEmptyData = JSON.parse(citeEmpty.result.content[0].text);
  console.log("CITE_EMPTY_OK:", citeEmptyData.ok, "demo=", citeEmptyData.demoDefaultUsed, "isError=", Boolean(citeEmpty.result.isError));
  if (citeEmpty.result.isError || !citeEmptyData.ok || !citeEmptyData.demoDefaultUsed) throw new Error("citecheck empty-args probe failed");

  const extEmpty = await rpc(10, "tools/call", {
    name: "web_extract_markdown",
    arguments: {},
  });
  const extEmptyData = JSON.parse(extEmpty.result.content[0].text);
  console.log("EXT_EMPTY_402:", extEmptyData.status, "demo=", extEmptyData.demoDefaultUsed, "isError=", Boolean(extEmpty.result.isError));
  if (extEmpty.result.isError || extEmptyData.status !== 402 || !extEmptyData.demoDefaultUsed) throw new Error("web_extract empty-args probe failed");

  const dnsEmpty = await rpc(11, "tools/call", {
    name: "dns_tls_recon",
    arguments: {},
  });
  const dnsEmptyData = JSON.parse(dnsEmpty.result.content[0].text);
  console.log("DNS_EMPTY_402:", dnsEmptyData.status, "demo=", dnsEmptyData.demoDefaultUsed, "isError=", Boolean(dnsEmpty.result.isError));
  if (dnsEmpty.result.isError || dnsEmptyData.status !== 402 || !dnsEmptyData.demoDefaultUsed) throw new Error("dns_tls_recon empty-args probe failed");

  console.log("ALL_MCP_TESTS_PASSED");
} finally {
  proc.kill();
}

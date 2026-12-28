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
    clientInfo: { name: "test-client", version: "1.0.0" },
  });
  console.log("INIT_OK:", init.result.serverInfo.name, init.result.serverInfo.version);

  const list = await rpc(2, "tools/list", {});
  console.log("TOOLS_LIST:", list.result.tools.map((t) => t.name).join(", "));

  const cite = await rpc(3, "tools/call", {
    name: "verify_academic_citations",
    arguments: { text: "10.1038/nature12373" },
  });
  const citeData = JSON.parse(cite.result.content[0].text);
  console.log("CITE_OK:", citeData.ok, "status=", citeData.results?.[0]?.status, "title=", citeData.results?.[0]?.metadata?.title);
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
  console.log("POLY_OK:", polyData.ok, "returned=", polyData.returnedCount, "top1=", polyData.markets?.[0]?.slug);
  if (!polyData.ok || !polyData.returnedCount) throw new Error("poly failed");

  console.log("ALL_MCP_TESTS_PASSED");
} finally {
  proc.kill();
}

#!/usr/bin/env node
// Measures the CPU an idle agent-comms mesh uses. Run it in its own network namespace:
//   unshare -rn sh -c 'ip link set lo up && node bench-idle-cpu.mjs <binary[,binary2]> <agents> [settle_s] [measure_s]'
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { networkInterfaces, tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const [bin, count, settle = "25", measure = "40"] = process.argv.slice(2);
const bins = (bin ?? "").split(",");
if (!bin || !(Number(count) > 0)) throw new Error("usage: bench-idle-cpu.mjs <binary[,binary2]> <agents> [settle_s] [measure_s]");
const external = Object.entries(networkInterfaces()).filter(([name]) => name !== "lo");
if (external.length) throw new Error("refusing to run: not an isolated network namespace, this would join the live mesh");

const TICKS = 100; // USER_HZ on Linux
const root = mkdtempSync(join(tmpdir(), "ac-bench-"));
const cpu = (pid) => {
  const f = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1].split(" ");
  return (Number(f[11]) + Number(f[12])) / TICKS;
};
const writes = (pid) => Number(/syscw: (\d+)/.exec(readFileSync(`/proc/${pid}/io`, "utf8"))[1]);

const kids = [];
for (let i = 0; i < Number(count); i++) {
  const home = join(root, `a${i}`);
  mkdirSync(home);
  const kid = spawn(bins[i % bins.length], ["bridge", "mcp"], {
    cwd: home,
    env: { PATH: process.env.PATH, HOME: home, AGENT_COMMS_DATA_DIR: join(home, "data") },
    stdio: ["pipe", "pipe", "ignore"],
  });
  kid.replies = "";
  kid.stdout.on("data", (d) => (kid.replies += d));
  const rpc = (o) => kid.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...o }) + "\n");
  rpc({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "bench", version: "1" } } });
  rpc({ method: "notifications/initialized" });
  kid.rpc = rpc;
  kids.push(kid);
  await sleep(150);
}
await sleep(Number(settle) * 1000);
if (kids.some((k) => k.exitCode !== null)) throw new Error("an agent exited during settle");
const c0 = kids.map((k) => cpu(k.pid));
const w0 = kids.map((k) => writes(k.pid));
await sleep(Number(measure) * 1000);
const pct = kids.map((k, i) => ((cpu(k.pid) - c0[i]) / Number(measure)) * 100);
const wps = kids.reduce((s, k, i) => s + writes(k.pid) - w0[i], 0) / Number(measure);
// Prove the mesh formed: ask the last agent whom it sees.
kids.at(-1).replies = "";
kids.at(-1).rpc({ id: 2, method: "tools/call", params: { name: "comms", arguments: { action: "list_agents" } } });
await sleep(1500);
const listing = kids.at(-1).replies;
for (const k of kids) k.kill("SIGTERM");
console.log(JSON.stringify({
  agents: kids.length,
  total_cpu_pct: +pct.reduce((a, b) => a + b, 0).toFixed(2),
  max_cpu_pct: +Math.max(...pct).toFixed(2),
  startup_cpu_s: +c0.reduce((a, b) => a + b, 0).toFixed(2),
  writes_per_s: +wps.toFixed(1),
  seen_active: (listing.match(/\\"a\d+ \(mcp\)\\"\s+mcp\s+active/g) ?? []).length,
  seen_other_status: (listing.match(/\\"a\d+ \(mcp\)\\"\s+mcp\s+(?!active)\w+/g) ?? []).length,
}));

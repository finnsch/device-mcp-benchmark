// Times Device MCP's typing calls on the demo app (examples/swiftui-demo), installed on a booted iPhone 17 Pro Simulator.
// Device MCP.app must be running.
//   UDID=<simulator udid> node bench/device-mcp/timing.mjs
import { execFileSync } from "node:child_process";
import { McpClient } from "../lib/mcp.mjs";

const device = process.env.UDID;
if (!device) throw new Error("set UDID to the Simulator's UDID");
const app = "dev.simtap.demo";
const c = new McpClient({ command: "/Applications/Device MCP.app/Contents/MacOS/device-mcp" });
await c.initialize();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = (tool, args = {}) => c.call(tool, { device, ...args });
const text = (r) => r.content.map((x) => x.text ?? "").join("\n");
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const email = () => call("tap", { x: 201, y: 194 });
const emptySpace = () => call("tap", { x: 201, y: 600 });

async function reset() {
  try { execFileSync("xcrun", ["simctl", "terminate", device, app], { stdio: "ignore" }); } catch { /* not running */ }
  execFileSync("xcrun", ["simctl", "launch", device, app], { stdio: "ignore" });
  await sleep(2500);
  await call("list_elements");
  await sleep(1000);
}
const focused = async () => { await reset(); await email(); await sleep(4000); };

async function time(label, prepare, tool, args) {
  const ms = [];
  let errors = 0;
  for (let i = 0; i < 5; i++) {
    await prepare();
    const r = await call(tool, args);
    ms.push(r.ms);
    if (r.isError) { errors++; console.error(text(r).slice(0, 200)); }
  }
  console.log(label.padEnd(56), `${(median(ms) / 1000).toFixed(2)} s  [${ms.map(Math.round).join(", ")}]${errors ? `  (${errors} errors)` : ""}`);
}

const address = "gary@example.com";
const version = execFileSync("/usr/bin/defaults", ["read", "/Applications/Device MCP.app/Contents/Info.plist", "CFBundleShortVersionString"], { encoding: "utf8" }).trim();
console.log(`Device MCP ${version}, iOS Simulator, ${new Date().toISOString().slice(0, 10)}. Median of 5 calls, then every call in ms.\n`);
await time("tap", reset, "tap", { x: 201, y: 194 });
await time("type_text, 1 character, focused 4 s", focused, "type_text", { text: "a" });
await time("type_text, 16 characters, focused 4 s", focused, "type_text", { text: address });
await time("type_text, 64 characters, focused 4 s", focused, "type_text", { text: "a".repeat(64) });
await time("fill, empty text", reset, "fill", { field: "email", text: "" });
await time("fill, 1 character", reset, "fill", { field: "email", text: "a" });
await time("fill, 16 characters", reset, "fill", { field: "email", text: address });
await time("fill, 16 characters, field already focused 4 s", focused, "fill", { field: "email", text: address });

console.log("\ntype_text, 1 character, by what came before it");
await time("focused, 4 s idle, tap on empty space", async () => { await focused(); await emptySpace(); }, "type_text", { text: "a" });
await time("focused, 4 s idle, tap on the same field", async () => { await focused(); await email(); }, "type_text", { text: "a" });
await time("right after another type_text", async () => { await focused(); await call("type_text", { text: "a" }); }, "type_text", { text: "a" });

console.log("\ntype_text, 1 character, after a pause following the focusing tap");
for (const pause of [0, 250, 500, 1000, 2000, 4000]) {
  await time(`pause ${pause} ms`, async () => { await reset(); await email(); await sleep(pause); }, "type_text", { text: "a" });
}
await c.close();

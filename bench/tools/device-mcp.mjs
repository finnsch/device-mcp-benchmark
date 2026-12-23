// Device MCP adapter for the simulator-use benchmark harness (NoMac-app/simulator-use, commit
// d75ef5e). Copy to bench/tools/device-mcp.mjs, then check it with `node bench/run.mjs --tool device-mcp --udid $UDID --probe`.
//
// Device MCP.app must be running; `device-mcp` is the stdio server agents start, and it talks to the app.
//   read : list_elements, the accessibility tree with refs. The final read needs the plain "Welcome" text, which
//          view=controls leaves out, so it always uses the full tree. Set DEVICE_MCP_VIEW=controls to use the compact
//          view for the other reads (a second, labelled run).
//   tap  : tap by the ref from the last read, with then=changes, so the answer says what the tap did.
//   type : fill by accessibility identifier, one call, with then=changes.
//   batch: one batch_commands call, with then=changes after the last step.
//   DEVICE_MCP_THEN=none leaves then=changes out of tap, type and batch.
import { execFileSync } from "node:child_process";
import { need } from "./lib.mjs";

const APP = process.env.DEVICE_MCP_APP ?? "/Applications/Device MCP.app";
const VIEW = process.env.DEVICE_MCP_VIEW ?? "all";
// DEVICE_MCP_THEN=none drops then=changes from the actions (a second, labelled run).
const THEN = process.env.DEVICE_MCP_THEN === "none" ? null : "changes";

// A row: `  e7 Button "Sign In" id=signIn (20,300,362,44)`.
function remember(ctx, text) {
  ctx.state.refs ??= {};
  for (const line of String(text).split("\n")) {
    const ref = line.match(/\b(e\d+)\b/)?.[1];
    const id = line.match(/\bid=([A-Za-z0-9_]+)/)?.[1];
    if (ref && id) ctx.state.refs[id] = ref;
  }
}

async function act(ctx, tool, args) {
  const rec = await ctx.call(tool, { ...args, ...(THEN ? { then: THEN } : {}) });
  remember(ctx, rec.text); // the answer is a whole new listing, with new refs, when the screen changed a lot
}

async function list(ctx, view) {
  const rec = await ctx.call("list_elements", { device: ctx.udid, ...(view === "all" ? {} : { view }) });
  ctx.state.refs = {};
  remember(ctx, rec.text);
}

export default {
  id: "device-mcp", name: VIEW === "all" ? "Device MCP" : `Device MCP (view=${VIEW})`, kind: "mcp",
  notes: [
    "Device MCP.app runs next to its stdio server and mirrors the Simulator while the benchmark runs.",
    `Reads use list_elements with view=${VIEW}; the final read always uses the full tree.`,
    THEN ? "Actions ask for then=changes, so their answers include what changed on screen." : "Actions do not ask for then=changes.",
  ],
  server: () => ({ command: `${APP}/Contents/MacOS/device-mcp` }),
  version: () => execFileSync("/usr/bin/defaults", ["read", `${APP}/Contents/Info.plist`, "CFBundleShortVersionString"], { encoding: "utf8" }).trim(),
  // The harness rebooted the Simulator, so the first call also starts the mirror.
  async setup(ctx) {
    await ctx.call("select_device", { device: ctx.udid });
    await ctx.call("list_elements", { device: ctx.udid }, { timeoutMs: 300_000 });
  },
  async read(ctx) { await list(ctx, VIEW); },
  async finalRead(ctx) { await list(ctx, "all"); },
  async tap(ctx, what) { await act(ctx, "tap", { device: ctx.udid, ref: need(ctx.state.refs?.[what], what, "Device MCP") }); },
  async type(ctx, field, text) { await act(ctx, "fill", { device: ctx.udid, field, text }); },
  async batch(ctx, steps) {
    await act(ctx, "batch_commands", {
      commands: steps.map(([what, field, value]) => what === "type"
        ? { tool: "fill", arguments: { device: ctx.udid, field, text: value } }
        : { tool: "tap_text", arguments: { device: ctx.udid, text: field, match: "exact" } }),
    });
  },
};

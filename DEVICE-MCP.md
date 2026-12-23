# Device MCP on the simulator-use benchmark

This repository is a copy of [NoMac-app/simulator-use](https://github.com/NoMac-app/simulator-use) (MIT) at commit `d75ef5e`, with an adapter for [Device MCP](https://github.com/ProxymanApp/device-mcp-issues-tracker) and the results of one comparison run. It is not affiliated with either project.

Changes to the harness: `bench/tools/device-mcp.mjs`, `bench/device-mcp/`, three result folders, and a switch in `bench/run.mjs` (`BENCH_KEEP_MCPBRIDGE=1`) that spares other `mcpbridge` processes. It was off for the main run and on for the extra run.

> **All tests ran on an iOS Simulator, not on a real device.**

## Result

Median of three rounds, with the range across rounds in brackets.

| | simulator-use 0.19.9 | RocketSim 17.0.0 | Xcode MCP 27.3 | Device MCP 1.16.0 |
| --- | --- | --- | --- | --- |
| Sign-in, step by step | **2.09 s** (2.07–2.11) | 2.32 s (2.29–2.36) | 3.33 s (3.24–3.35) | 11.49 s (10.69–11.51) |
| Sign-in, batched | **1.42 s** (1.42–1.43) | 2.10 s (2.07–2.14) | no batch call | 10.49 s (10.24–10.98) |
| Tap | 0.39 s (0.37–0.40) | **0.29 s** (0.29–0.31) | 0.72 s (0.69–0.77) | 1.13 s (1.13–1.13) |
| Type an email address | **0.66 s** (0.65–0.67) | 1.23 s (1.20–1.25) | 1.15 s (1.14–1.18) | 4.42 s (3.96–4.93) |
| Read after an app relaunch | **0.18 s** (0.16–0.18) | 0.22 s (0.21–0.23) | **0.19 s** (0.18–0.19) | 0.31 s (0.30–0.32) |
| Read again, screen unchanged | 0.069 s | 0.025 s | 0.088 s | **0.006 s** |
| Tokens per read | 72 | **50** | 2,398 | 153 |
| Tokens per sign-in | 194 | **161** | 12,732 | 653 |
| Tool list tokens | 2,549 | none (CLI, see below) | 21,886 | 16,727 |
| Sign-ins that worked, step by step | 30 of 30 | 30 of 30 | 30 of 30 | 30 of 30 |
| Sign-ins that worked, batched | 30 of 30 | 30 of 30 | | 30 of 30 |
| Taps that worked | 60 of 60 | 60 of 60 | 60 of 60 | 60 of 60 |

## Extra run: without `then=changes`

The adapter asks Device MCP to report what changed after each action. To see what that costs, Device MCP ran twice with it and twice without (order: with, without, without, with), later the same day. Each cell shows both rounds.

| Device MCP | With `then=changes` | Without |
| --- | --- | --- |
| Tap | 1.12 and 1.14 s | 0.39 and 0.39 s |
| Type an email address | 4.93 and 4.96 s | 3.95 and 3.91 s |
| Sign-in, step by step | 13.50 and 10.98 s | 11.49 and 11.48 s |
| Sign-in, batched | 11.08 and 10.44 s | 9.54 and 10.59 s |
| Read after an app relaunch | 0.28 and 0.29 s | 0.85 and 0.84 s |
| Tokens per sign-in | 648 | 432 |

- **Taps become as fast as simulator-use's** (0.39 s), still behind RocketSim (0.29 s). The answer then no longer says what the tap did.
- **Part of the saving comes back in the next read**, which took about 0.56 s longer. The reason was not checked.
- **Sign-in does not get clearly faster.** The ranges overlap. Filling the two fields takes most of the time, about 8.3 s of 11.5 s.
- All sign-ins and taps worked in all four rounds.
- Run with `DEVICE_MCP_THEN=none`, `BENCH_KEEP_MCPBRIDGE=1` (other sessions' `mcpbridge` processes stayed alive) and RocketSim closed. Raw results: `bench/results/2026-12-22-then/`. Token counts here are rounded from the raw answers and can differ by a few from the main table.

## Setup

- MacBook with M5 Pro, 48 GB, macOS 27.3, Xcode 27.3, Node 26.15.1.
- Simulator: iPhone 17 Pro, iOS 27.3, rebooted before each tool, Device Hub closed.
- Each tool ran three times, in rotating order (`bench/device-mcp/run-rounds.sh`).
- Per tool and round: 20 reads, 20 taps, 10 typings, 10 sign-ins step by step and 10 batched.
- Adapters: `bench/tools/device-mcp.mjs`, RocketSim's adapter (not included here, see below), and the harness's own for simulator-use and Xcode MCP.
- Raw results: `bench/results/2026-12-22/`.

## Reproduce

1. Install simulator-use: `npm install -g --prefix ~/bench-tools simulator-use@0.19.9`.
2. Create an iPhone 17 Pro Simulator, then build, install and launch `examples/swiftui-demo` (`xcodegen generate` first).
3. Download RocketSim's adapter. It belongs to RocketSim's repository, which doesn't license redistribution:
   ```sh
   curl -fsSL https://raw.githubusercontent.com/AvdLee/RocketSimApp/892e573afbee22bba7437cf63a4dddd77308d15a/Benchmarks/simulator-use/rocketsim.mjs -o bench/tools/rocketsim.mjs
   ```
4. Run `bench/device-mcp/run-rounds.sh` (its header lists the variables and side effects).

RocketSim describes its own use of this harness in [its article](https://www.rocketsim.app/blog/testing-ai-agents-ios-simulator/#testing-the-cli-and-agent-skill-together).

## Where Device MCP's typing time goes

Measured on December 23 with `bench/device-mcp/timing.mjs`. Median of 5 MCP tool calls. Full output, with every call: `bench/results/2026-12-23-timing/timing.txt`.

| Call | Time |
| --- | --- |
| `tap` | 0.07 s |
| `type_text`, 1 character, field focused and idle | 1.1 s |
| `fill`, empty text on an empty field | 2.3 s |
| `fill`, 16 characters | 4.0 s |
| `fill`, 16 characters, field already focused | 3.9 s |

| Pause after the tap that focuses the field | `type_text` | Pause + call |
| --- | --- | --- |
| 0 s | 3.31 s | 3.31 s |
| 0.5 s | 2.85 s | 3.35 s |
| 1 s | 2.31 s | 3.31 s |
| 2 s | 1.75 s | 3.75 s |
| 4 s | 1.07 s | 5.07 s |

## Limits

- **One screen with five elements.** Larger screens and the number of steps an agent needs are not covered.
- **Tokens are characters divided by 4**, not counted by a model.
- **Device MCP's 6 ms read is for an unchanged screen.** Its first read in a row took about 0.15 s and the later ones a few milliseconds. Quote the read after a relaunch instead.
- **Tool list tokens are an upper limit.** Claude Code can load tool definitions on demand. RocketSim has no tool list, but agents load its skill file, about 6,900 tokens, which the harness doesn't count.
- **Xcode MCP also returns structured data** (753 characters per read and tap, 3,765 per sign-in) that the token counts leave out. The other three returned none.
- **Not recorded:** Device MCP's settings, whether automatic updates were off, which other apps and simulators were running, and whether the Mac was plugged in.
- **Not run:** the `view=controls` row, the `device-mcp-cli` row and the check with simulator-use 0.15.3.
- The harness is published by the maker of simulator-use.

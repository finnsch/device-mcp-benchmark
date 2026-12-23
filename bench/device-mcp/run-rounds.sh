#!/bin/bash
# Three rounds in rotating order for four tools. Run from the repository root, in Terminal (not through an agent):
# it quits Device MCP and RocketSim, and the harness kills every mcpbridge process.
#   export UDID=<a Simulator used only for this> BENCH_TOOLS=<where simulator-use is installed>
#   export PATH="$BENCH_TOOLS/bin:/Applications/Device MCP.app/Contents/MacOS:$PATH"
#   bash bench/device-mcp/run-rounds.sh
# Setup: see DEVICE-MCP.md.
set -u
OUT=bench/results/$(date +%F)
bench_one() {
  device-mcp-cli app quit; osascript -e 'quit app "RocketSim"'; sleep 5
  case $2 in
    device-mcp) device-mcp-cli app open ;;
    rocketsim) open -g /Applications/RocketSim.app --args -suppress_simulator_host_activation 1 ;;
  esac
  sleep 10
  bash bench/run-all.sh "$OUT/$1" "$2"
}
for t in xcode-mcp device-mcp rocketsim simulator-use; do bench_one r1 $t; done
for t in simulator-use rocketsim device-mcp xcode-mcp; do bench_one r2 $t; done
for t in device-mcp xcode-mcp simulator-use rocketsim; do bench_one r3 $t; done
for r in r1 r2 r3; do node bench/summarize.mjs "$OUT/$r"; done

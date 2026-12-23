Tokens: characters / 4 (no ANTHROPIC_API_KEY was set). Images: width * height / 750 after scaling to at most 2576 px on the long edge and about 4784 tokens.

| Tool | Mac | Sign-in flow (median) | Flow tokens | Flow ok | Read median | Read p90 | Read tokens | Tap median | Tap p90 | Tap reports change | Type median | Tool list tokens |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| simulator-use 0.19.9 |  | 2.11 s | 194 | 10/10 | 69 ms | 71 ms | 72 | 372 ms | 655 ms | 20/20 | 649 ms | 2,549 |
| RocketSim 17.0.0 (346) |  | 2.36 s | 161 | 10/10 | 26 ms | 31 ms | 50 | 306 ms | 359 ms | 20/20 | 1.25 s | 0 |
| Xcode MCP Xcode 27.3, Build version 27C47 |  | 3.24 s | 12,732 | 10/10 | 89 ms | 90 ms | 2,398 | 772 ms | 788 ms | 20/20 | 1.18 s | 21,886 |
| Device MCP 1.16.0 |  | 10.7 s | 653 | 10/10 | 6 ms | 9 ms | 153 | 1.13 s | 1.16 s | 20/20 | 4.93 s | 16,727 |

Batched flow (where the tool has a batch or sequence call):

| Tool | Batched flow (median) | Tokens | ok |
|---|---|---|---|
| simulator-use (Mac null) | 1.42 s | 179 | 10/10 |
| RocketSim (Mac null) | 2.14 s | 160 | 10/10 |
| Device MCP (Mac null) | 10.2 s | 585 | 10/10 |

Failures:


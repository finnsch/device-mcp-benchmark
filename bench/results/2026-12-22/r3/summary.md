Tokens: characters / 4 (no ANTHROPIC_API_KEY was set). Images: width * height / 750 after scaling to at most 2576 px on the long edge and about 4784 tokens.

| Tool | Mac | Sign-in flow (median) | Flow tokens | Flow ok | Read median | Read p90 | Read tokens | Tap median | Tap p90 | Tap reports change | Type median | Tool list tokens |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| simulator-use 0.19.9 |  | 2.09 s | 194 | 10/10 | 69 ms | 78 ms | 72 | 396 ms | 677 ms | 20/20 | 672 ms | 2,549 |
| RocketSim 17.0.0 (346) |  | 2.29 s | 161 | 10/10 | 25 ms | 29 ms | 50 | 289 ms | 299 ms | 20/20 | 1.20 s | 0 |
| Xcode MCP Xcode 27.3, Build version 27C47 |  | 3.35 s | 12,736 | 10/10 | 88 ms | 89 ms | 2,398 | 690 ms | 789 ms | 20/20 | 1.15 s | 21,886 |
| Device MCP 1.16.0 |  | 11.5 s | 653 | 10/10 | 4 ms | 7 ms | 153 | 1.13 s | 1.15 s | 20/20 | 4.42 s | 16,727 |

Batched flow (where the tool has a batch or sequence call):

| Tool | Batched flow (median) | Tokens | ok |
|---|---|---|---|
| simulator-use (Mac null) | 1.42 s | 179 | 10/10 |
| RocketSim (Mac null) | 2.07 s | 160 | 10/10 |
| Device MCP (Mac null) | 10.5 s | 585 | 10/10 |

Failures:


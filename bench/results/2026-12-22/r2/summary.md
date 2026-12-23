Tokens: characters / 4 (no ANTHROPIC_API_KEY was set). Images: width * height / 750 after scaling to at most 2576 px on the long edge and about 4784 tokens.

| Tool | Mac | Sign-in flow (median) | Flow tokens | Flow ok | Read median | Read p90 | Read tokens | Tap median | Tap p90 | Tap reports change | Type median | Tool list tokens |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| simulator-use 0.19.9 |  | 2.07 s | 194 | 10/10 | 73 ms | 78 ms | 72 | 391 ms | 663 ms | 20/20 | 661 ms | 2,549 |
| RocketSim 17.0.0 (346) |  | 2.32 s | 161 | 10/10 | 26 ms | 27 ms | 50 | 291 ms | 298 ms | 20/20 | 1.22 s | 0 |
| Xcode MCP Xcode 27.3, Build version 27C47 |  | 3.33 s | 12,736 | 10/10 | 88 ms | 103 ms | 2,398 | 721 ms | 804 ms | 20/20 | 1.14 s | 21,886 |
| Device MCP 1.16.0 |  | 11.5 s | 653 | 10/10 | 6 ms | 8 ms | 153 | 1.12 s | 1.16 s | 20/20 | 3.96 s | 16,727 |

Batched flow (where the tool has a batch or sequence call):

| Tool | Batched flow (median) | Tokens | ok |
|---|---|---|---|
| simulator-use (Mac null) | 1.43 s | 179 | 10/10 |
| RocketSim (Mac null) | 2.10 s | 160 | 10/10 |
| Device MCP (Mac null) | 11.0 s | 585 | 10/10 |

Failures:


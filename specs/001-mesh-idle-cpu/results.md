# Results, 2026-12-24 (24-thread Linux desktop, isolated network namespaces)

| 20 idle agents, no hub | Total CPU, % of one core | Startup CPU, s |
|---|---|---|
| Stock 11.4.0, three runs | 3.83, 4.10, 3.90 | 2.67, 2.89, 2.95 |
| Signature crates at opt-level 3, two runs | 2.45, 2.77 | 2.03, 2.20 |
| All crates at opt-level 3, two runs | 2.28, 2.77 | 1.92, 2.01 |
| Both changes, one run | 2.50 | 2.24 |

| Applying an unchanged 200-advert directory again | Time |
|---|---|
| Stock check, opt-level z / 3 | 63.39 ms / 24.16 ms |
| With the fix, opt-level z / 3 | 0.30 ms / 0.13 ms |

The timing arms ran together without labels, so z and 3 are assigned by speed.

- Half stock and half patched, idle 75 s: all 20 agents listed as active.
- Tests: wire-mesh 550 passed, 0 failed; agent-comms 311 passed, 0 failed with the fix linked in.
- SC-001 holds in the two stock-against-crypto comparisons (36%, 32%) and in the run with both changes (36%).

Not covered: a mesh fed by a real hub, a CPU profile of a live process, clippy and the wasm32 check on agent-comms, package size.

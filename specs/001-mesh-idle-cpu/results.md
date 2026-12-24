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

## Fed by a real hub, and combined with the directory fix (95e570f)

| 24 idle agents, % of one core | Hub trusted | No hub trust |
|---|---|---|
| Stock 11.4.0 | 7.67 | 6.90 |
| Directory fix | 7.40 | 6.90 |
| Directory fix, faster signatures, unchanged-advert skip | 4.80 | 4.37 |

On the live mesh for 30 s, one run each: stock 29%, directory fix 4%, all fixes 1%. These figures predate the proof fix.

## Agents on different machines did not see each other

- Cause: no bridge ever minted the account and machine proofs its adverts must carry. Only tests called the minting function.
- Test: without the fix, two bridges that trust each other's machine time out after 15 s; with it they meet in 0.26 s.
- Two isolated machines, three agents each, hub 11.1.1: every agent sees 3 of 3, also 60 s after a hub restart. Before: 0 of 3.
- Live: Megafactory on the old build lists a new Fortress agent. Fortress does not list Megafactory's old-build agent.
- Mixed old and new builds delivered 4 of 4 direct messages on one machine.
- Checks: 312 passed, 1 failed. The failure is `codex_delivery a_codex_home_too_long_for_a_socket_still_queues` ("Text file busy"); that file passed 10 of 10 reruns. Clippy and fmt are clean.

Not covered: a CPU profile of a live process, the wasm32 check, package size.

## All six Linux machines, 2026-12-24

New copies on Fortress, Megafactory, casaos, vps-brunhilde and zedgrafana each see the other four. Direct messages between Fortress and each of the others arrived both ways, after the receiver accepted the first one. zed-online-dev has the build but sees nobody: the hub does not admit it and it trusts no machine.

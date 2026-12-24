# Plan: Lower CPU use of an idle mesh

## What measurement showed
- 20 stock agents alone on one machine use about 4% of one core in total. An idle local mesh is not the problem.
- On the live machines, nearly all traffic each agent receives comes from the one local agent that holds the relay link. It passes the hub's directory on to every local agent, about 9 to 20 kB/s each.
- `GossipDirectory::apply_one` in wire-mesh-core checks the signature of an advert again when it is identical to the one held, although its comment says replays are free. The comparison is `<`, so equal snapshots fall through.

## Changes
1. **wire-mesh-core**: an advert equal to the held, already verified one is admitted without a second signature check. Any difference is verified as before. Patch: `wire-mesh-skip-unchanged-advert.patch`.
2. **agent-comms**: build the signature crates with `opt-level = 3`; the rest stays at `z`.

## Rejected
- Re-announcing every 60 s: equal to the 60 s stale limit, so live agents would flicker offline.
- `opt-level = 3` for everything: no clear gain over change 2, and the binary grows by about 30%.

## Rollback
Reinstall the published 11.4.0 package. No stored data or wire format changes.

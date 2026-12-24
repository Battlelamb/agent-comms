# Upstream, 2026-12-24

The pull request branches replace the code on this branch. They hold the fixes from the review.

| What | Where | Branch |
|---|---|---|
| Trusting a machine or an account admits no device | ExaDev/agent-comms#672 | |
| Mint account and machine proofs in every bridge | ExaDev/agent-comms#673 | `fix/mint-group-proofs` |
| One hub directory pass per gossip frame | ExaDev/agent-comms#674 | `fix/hub-directory-once` |
| Faster signature crates | ExaDev/agent-comms#675 | `perf/signature-opt-level` |
| Skip an advert that has not changed | ExaDev/wire-mesh#540 | `perf/skip-unchanged-advert` |

#673 and #674 both add a test at the end of `runtime.rs` and `hub_relay.rs`. Whichever is merged second needs a rebase that keeps both tests.

## What the review changed

- The cc-peer bridge and the sessions the default front serves now mint proofs too.
- A renewed proof is checked before the earlier one lapses.
- The refresh uses wall-clock time, so it also works after the machine slept.
- The keys are read once, so a running bridge does not mix two accounts, and a refresh never creates a new identity.
- A frame with more than eight proofs is checked completely.

The reviewer was a second Claude agent. No model from another family was available: Codex was at its usage limit, DeepSeek had no balance and Kimi timed out.

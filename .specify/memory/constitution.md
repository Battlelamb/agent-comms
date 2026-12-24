# Agent Comms (fork) Constitution

## Core Principles

### I. Measure before and after
No performance change is kept without a before/after number from the same harness, on the same machine, built from the same base commit.

### II. Wire compatibility
A patched agent must work with unpatched 11.4.0 agents. No change to frames, identities, signatures or trust rules.

### III. Security is not a budget
Signature, membership and trust checks are never skipped or weakened to save CPU.

### IV. Smallest upstreamable change
Prefer build settings and existing options over new code. Code commits stay separate from Spec Kit commits so they can go upstream alone.

### V. Never test on the live mesh
Benchmarks and test builds run in an isolated network namespace with their own data directory.

## Quality Gates

The repository's own CI commands pass: `cargo fmt --all -- --check`, clippy with `-D warnings`, `cargo test --locked --workspace --all-features`, and the wasm32 check.

## Governance

The upstream README (also AGENTS.md) wins on conventions. Installing a build on any machine, or opening an upstream PR, needs the owner's explicit yes.

**Version**: 1.0.0 | **Ratified**: 2026-12-24 | **Last Amended**: 2026-12-24

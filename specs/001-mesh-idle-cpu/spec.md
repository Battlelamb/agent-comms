# Feature Specification: Lower CPU use of an idle mesh

**Feature Branch**: `perf/mesh-idle-cpu`
**Created**: 2026-12-24
**Status**: Draft
**Base**: v11.4.0 (2a6330d)
**Input**: Nine idle agent-comms processes used about 20 to 70% of a core each on a 12-thread laptop. Every agent and harness must stay reachable, so turning it off is not an option.

## User Scenarios & Testing

### User Story 1 - Many idle sessions do not slow the machine (Priority: P1)
A person keeps 10 to 20 agent sessions open. While nobody sends messages, the mesh uses little CPU.

**Independent Test**: `bench-idle-cpu.mjs` with 10 and 20 agents, stock against patched.

**Acceptance Scenarios**:
1. **Given** 20 idle agents, **When** CPU is measured after settling, **Then** the patched total is at least 30% below stock.
2. **Given** a patched mesh, **When** one agent lists agents, **Then** it sees every other agent.

### User Story 2 - Mixed versions keep working (Priority: P1)
Machines are updated one at a time, so patched and stock agents share a mesh.

**Independent Test**: a mesh of half stock and half patched agents.

**Acceptance Scenarios**:
1. **Given** a mixed mesh idle for over 60 seconds, **When** any agent lists agents, **Then** no live agent is shown as stale or offline.

## Edge Cases
- A peer treats presence older than 60 s (`DEFAULT_PRESENCE_STALE_AFTER_MS`) as stale. A re-announce interval of 60 s would make live agents flicker, so 60 s is ruled out.
- Agents starting together cause a connection burst; startup CPU must not get worse.

## Requirements
- **FR-001**: Idle CPU falls without changing the wire format or any trust check.
- **FR-002**: Presence stays fresh for unpatched peers.
- **FR-003**: The change is limited to build settings unless measurement shows that is not enough.
- **FR-004**: The npm package stays within the repository's own `package-size` check.

## Success Criteria
- **SC-001**: At least 30% less total idle CPU with 20 agents, in every repeated run.
- **SC-002**: Startup CPU is no higher than stock.
- **SC-003**: All repository CI commands pass.

## Assumptions
- The benchmark has no internet hub, so it does not cover traffic from other machines.
- The live cause was not profiled. Results show what a change does to a local mesh, not proof of the live cause.

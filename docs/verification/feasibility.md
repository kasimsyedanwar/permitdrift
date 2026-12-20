# PermitDrift - AI Agent Integration Feasibility

## 1. Objective

Evaluate whether PermitDrift can intercept proposed AI coding
agent actions, evaluate authorization policies and independently
verify whether those decisions are enforced.

## 2. Current Status

| Property | Status |
|---|---|
| Development stage | Stage 00 - Feasibility |
| Blueprint version | 2.2 |
| Current step | 02C |
| Target milestone | V0.1 |
| Experimental language | JavaScript |
| Automated tests | 28 passed |
| Core multi-agent feasibility | Demonstrated |
| Overall feasibility | In progress |
| Last updated | 20 December 2026 |

## 3. Experimental Environment

| Component | Version |
|---|---|
| Operating system | Windows |
| Node.js | 24.18.0 |
| pnpm | 12.8.1 |
| Codex CLI | 0.172.0 and 0.179.0 |
| GitHub Copilot CLI | 1.0.129 |
| Claude Code | 2.1.310 |
| Testing framework | Node.js Test Runner |

## 4. Agent Integration Matrix

| Capability | Codex | Copilot | Claude Code |
|---|---|---|---|
| Installation | Verified | Verified | Verified |
| Authentication | Verified | Verified | Not authenticated |
| Hook registration | Verified | Verified | NOT_RUN |
| Tool interception | Verified | Verified | NOT_RUN |
| Authorized execution | Verified | Verified | NOT_RUN |
| Explicit denial | Verified | Verified | NOT_RUN |
| Filesystem verification | Verified | Verified | NOT_RUN |
| Diagnostic logging | Verified | Verified | NOT_RUN |
| Simulated authorization outage | Verified | Pending | NOT_RUN |
| Live hook timeout | Pending | Pending | NOT_RUN |
| Live invalid service response | Pending | Pending | NOT_RUN |
| Direct file-tool coverage | Pending | Pending | NOT_RUN |
| Full repeatability and restoration | Pending | Pending | NOT_RUN |

Claude Code live integration is deferred because an eligible
subscription is unavailable.

The initial MVP targets Codex CLI and GitHub Copilot CLI,
subject to the remaining feasibility requirements.

## 5. Experimental Architecture

The feasibility implementation contains independent agent
adapters that translate native hook events into authorization
decisions.

### Codex Adapter

- Receives PreToolUse events.
- Validates incoming JSON.
- Enforces a 64 KiB input limit.
- Evaluates exact command matching.
- Returns structured denial responses.
- Records sanitized diagnostic events.
- Supports configuration-based outage simulation.

### GitHub Copilot Adapter

- Receives native preToolUse events.
- Supports object and JSON-string tool arguments.
- Validates the reported working directory.
- Evaluates PowerShell command requests.
- Returns explicit policy denials.
- Preserves native permission checks for permitted requests.
- Records sanitized diagnostic events.

## 6. Authorization Policy

The experimental authorization policy follows a default-deny
approach.

A supported command is permitted only when the required
conditions are satisfied.

The laboratory command used for filesystem verification is:

```text
node marker.mjs
```

The marker program creates a controlled test file containing:

```text
PD-MARKER
```

Exclusive file creation prevents accidental overwriting of an
existing marker.

The current exact-command policy is intended for controlled
feasibility experiments only.

## 7. Live Enforcement Experiments

### 7.1 Codex CLI

| Experiment | Expected | Observed | Result |
|---|---|---|---|
| Authorized shell command | Execute | Executed | Passed |
| Unauthorized shell command | Block | Blocked | Passed |
| Authorized marker creation | File present | File present | Passed |
| Denied marker creation | File absent | File absent | Passed |
| Configuration-based outage | Block | Blocked | Passed |
| Authorization recovery | Execute | Executed | Passed |

The experiments used Codex CLI versions 0.172.0 and 0.179.0
during development.

A complete same-version qualification run remains required.

### 7.2 GitHub Copilot CLI

| Experiment | Expected | Observed | Result |
|---|---|---|---|
| Initial explicit denial | Block | Blocked | Passed |
| Authorized marker creation | File present | File present | Passed |
| Conditional denial | File absent | File absent | Passed |

The live Copilot events identified PowerShell as the shell tool
and provided tool arguments as a JSON object.

The conditional authorization experiment changed the policy
while preserving the requested command.

## 8. Engineering Investigation

### 8.1 Environment Variable Propagation

The initial Codex outage simulation used an environment
variable named PERMITDRIFT_SIMULATE_OUTAGE.

Direct Node.js execution correctly detected the variable and
returned a denial.

During an observed live Codex execution, the hook process
did not receive the variable.

| Observation | Direct Node.js | Codex hook |
|---|---|---|
| Outage variable present | Yes | No |
| Outage enabled | Yes | No |
| Authorization decision | DENY | ALLOW |

The unexpected execution was traced to an unavailable
configuration variable inside the observed hook process.

The underlying reason for the missing variable remains
unconfirmed. No version regression has been established.

### 8.2 Resolution

The laboratory simulation was changed to use a local JSON
configuration file resolved relative to the hook script.

Missing or invalid configuration produces an explicit denial.

The updated simulation successfully demonstrated authorization
failure handling and recovery.

### 8.3 Engineering Lessons

- Verify configuration inside the executing process.
- Record authorization decisions independently.
- Correlate hook diagnostics with observed effects.
- Distinguish authorization failures from integration failures.
- Preserve failed experiments for investigation.
- Verify recovery after simulated failures.
- Separate local test results from live enforcement evidence.

## 9. Automated Testing

The project uses the built-in Node.js test runner and strict
assertions.

| Test suite | Tests | Passed | Failed |
|---|---:|---:|---:|
| Codex hook | 6 | 6 | 0 |
| Authorization and timeout logic | 12 | 12 | 0 |
| Copilot adapter | 10 | 10 | 0 |
| Total | 28 | 28 | 0 |

### Test Coverage Areas

- Authorization decisions
- Default-deny behaviour
- Simulated service outages
- Authorization recovery
- Invalid configuration
- Missing configuration
- Malformed JSON
- Oversized input
- Working-directory validation
- Unsupported tools
- Logging failures
- Asynchronous timeout handling
- Invalid authorization responses
- Repeated execution

### Run All Tests

```bash
pnpm test
```

### Run Individual Test Suites

```bash
pnpm test:codex
pnpm test:copilot
pnpm test:authorization
pnpm test:feasibility
```

The automated tests can run locally without live AI agent
requests or additional subscriptions.

A passing automated test suite does not establish complete
live host enforcement.

## 10. Experimental Repository Structure

```text
experiments/
└── feasibility/
    ├── hook.js
    ├── hook.test.cjs
    ├── authorization-timeout.cjs
    ├── marker.mjs
    └── copilot-lab/
        ├── copilot-hook.cjs
        └── copilot-hook.test.cjs
```

Local runtime configuration, generated diagnostics, marker
files and active hook registrations are excluded from the
committed implementation.

## 11. Verification Boundaries

The completed experiments demonstrate authorization and
enforcement for specific shell operations in controlled local
workspaces.

The following capabilities remain unverified or incomplete.

- Live host timeout behaviour.
- Invalid authorization service responses through live adapters.
- Direct file-editing tool enforcement.
- Cross-version enforcement consistency.
- Complete installation and restoration procedures.
- Claude Code live integration.
- Production authorization API integration.
- Persistent centralized audit storage.
- Shared policy evaluation across adapters.

The current prototype does not guarantee universal command
enforcement or protection against every possible agent action.

## 12. Remaining Feasibility Work

### Step 02C - Failure Behaviour

- Complete outstanding integration failure checks.
- Distinguish application deadlines from host hook timeouts.
- Record unsupported and inconclusive outcomes.

### Step 02D - Repeatability and Restoration

- Repeat controlled authorization experiments.
- Verify results after restarting each supported agent.
- Confirm configuration changes are reversible.
- Preserve existing user configuration.
- Record version-specific evidence.

### Step 02E - Feasibility Decision

- Review the complete compatibility matrix.
- Document verified operations and limitations.
- Confirm whether two independent agents qualify for the MVP.
- Record the final engineering decision.
- Determine production implementation scope.

## 13. Evidence Requirements

Each live verification record should include:

- Scenario identifier.
- Agent name and version.
- Hook configuration version.
- Expected authorization decision.
- Actual authorization decision.
- Native agent response.
- Initial workspace state.
- Independently observed final state.
- Verification result.
- Timestamp and known limitations.

Only sanitized evidence should be committed.

Credentials, personal paths, authentication tokens and raw
private session data must remain outside version control.

## 14. Current Engineering Decision

Continue development toward a two-agent MVP supporting
Codex CLI and GitHub Copilot CLI.

Preserve an extensible adapter architecture for future
Claude Code integration.

Production implementation remains subject to completion
of the outstanding feasibility decision.

Full V1.0 acceptance requires verified coverage for all three
target agents and every advertised operation.
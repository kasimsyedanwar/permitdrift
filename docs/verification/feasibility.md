# PermitDrift — Codex Feasibility

## Objective

Evaluate whether PermitDrift can integrate with OpenAI Codex
to evaluate proposed agent actions and independently verify
whether authorization decisions are enforced.

## Current Status

| Property | Status |
|---|---|
| Development stage | Feasibility and Foundation |
| Official step | 02 |
| Last completed experimental task | 02.05.6 |
| Target milestone | V0.1 |
| Overall feasibility | Partially completed |

## Experimental Environment

| Component | Version / Status |
|---|---|
| Runtime | Node.js 24.18.0 |
| Language | JavaScript |
| Agent | OpenAI Codex CLI |
| Agent version | 0.172.0 |
| Authentication | Authenticated |
| Testing method | Local synthetic input |

## Experimental Implementation

A standalone JavaScript prototype named `hook.js` was
developed in an isolated local laboratory directory.

The prototype explores the following capabilities.

- Reading standard input.
- Parsing JSON payloads.
- Extracting nested object properties.
- Evaluating default-deny authorization logic.
- Generating structured JSON responses.
- Handling exceptions.
- Managing process exit codes.

The experimental implementation remains outside the
official application source code.

## Prototype Processing Flow

1. Receive input through standard input.
2. Collect the incoming data.
3. Parse the JSON payload.
4. Extract the relevant action information.
5. Evaluate the authorization logic.
6. Produce a structured response.
7. Exit with the appropriate process status.

## Verification Status

| Capability | Status |
|---|---|
| Standard input handling | Implemented |
| JSON parsing | Implemented |
| Nested property extraction | Implemented |
| Default-deny logic | Implemented |
| Structured JSON responses | Implemented |
| Exception handling | Implemented |
| Process exit codes | Implemented |
| Local synthetic tests through 02.05.6 | Passed |
| Bounded input handling | Pending |
| Explicit input structure validation | Pending |
| Live Codex hook integration | Pending |
| Live allow enforcement | Pending |
| Live deny enforcement | Pending |
| Failure behaviour verification | Pending |
| Timeout behaviour verification | Pending |

## Verification Boundaries

Local synthetic tests establish that the experimental
prototype can process the tested inputs and produce
authorization responses.

The following claims remain unverified.

- Codex invokes the hook during a real agent operation.
- Codex correctly interprets the authorization response.
- An allowed operation produces the expected effect.
- A denied operation prevents the expected effect.
- Hook failures and timeouts produce acceptable behaviour.

## Remaining Feasibility Experiments

### 1. Bounded Input

Implement and verify an explicit input size limit.

### 2. Input Validation

Validate the structure and required properties of incoming
payloads before evaluating authorization decisions.

### 3. Native Hook Integration

Review current official Codex documentation and establish
a reversible integration in an isolated workspace.

Preserve existing configuration and native security controls.

### 4. Allow Control

Execute an authorized, harmless operation and independently
verify its expected effect.

### 5. Deny Control

Attempt an equivalent operation with an explicit deny
decision and independently verify that the prohibited
effect does not occur.

### 6. Failure and Timeout Testing

Evaluate controlled hook failures and timeouts.

Record the actual native host behaviour and identify
any enforcement limitations.

## Evidence Requirements

Future live experiments must record the following information.

- Agent and runtime versions.
- Scenario identifier.
- Relevant configuration.
- Initial workspace state.
- Expected authorization decision.
- Actual authorization decision.
- Native host response.
- Independently observed final workspace state.
- Verification result.
- Known limitations.

Use synthetic data and remove sensitive information
before committing evidence.

## Completion Criteria

Codex feasibility remains open until the required live
enforcement and failure experiments are performed,
evaluated and documented.

The V0.1 milestone requires independent evidence from
a real supported agent integration.

## Evidence Provenance

This document summarizes the recorded development
checkpoint through experimental task 02.05.6.

Detailed live enforcement evidence remains pending.
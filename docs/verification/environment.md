# PermitDrift — Development Environment

## Overview

This document records the development environment and tooling
verified during the initial feasibility and foundation stage.

The project targets local-first development using synthetic data,
offline infrastructure testing and zero additional expenditure.

## Development Platform

| Component | Version / Status |
|---|---|
| Operating System | Windows |
| Terminal | Windows PowerShell 5.1 |
| Code Editor | Visual Studio Code 1.148.0 |
| Version Control | Git 2.53.0.windows.1 |

## Runtime and Package Management

| Component | Version |
|---|---|
| Node.js | 24.18.0 |
| npm | 11.1.0 |
| pnpm | 12.8.1 |

The repository uses pnpm workspaces to manage applications
and shared packages within a single monorepo.

## AI Agent Integration Inventory

| Agent | Version | Installation | Authentication | Live Enforcement |
|---|---|---|---|---|
| OpenAI Codex CLI | 0.172.0 | Verified | Authenticated | Pending |
| Claude Code | 2.1.310 | Verified | Unauthenticated | Pending |
| Grok Build | Unverified | Unverified | Unverified | Pending |

Installation, authentication, integration and live enforcement
are tracked independently.

Successful authentication alone does not establish authorization
enforcement.

## Container Environment

| Component | Status |
|---|---|
| Docker Desktop | Registration detected |
| Docker CLI | Unavailable during inventory |
| Docker Compose | Unverified |

Docker troubleshooting is deferred until Step 13, when the
database infrastructure is introduced.

## Development Constraints

- Use local development environments.
- Use synthetic test data.
- Use local cloud fixtures.
- Perform infrastructure validation offline.
- Avoid provisioning paid cloud resources.
- Preserve native AI agent security controls.
- Keep credentials and sensitive configuration outside Git.

## Known Limitations

- Docker CLI availability requires investigation.
- Claude Code authentication remains pending.
- Grok Build availability requires verification.
- Live AI agent enforcement remains unverified.

## Evidence Scope

This inventory was reconstructed from the recorded Step 01
development checkpoint.

It documents observed tooling and access status at the time
of verification. Integration and enforcement experiments are
documented separately.
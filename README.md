# PermitDrift

PermitDrift is an AI agent authorization and enforcement
verification platform.

It helps developers define which actions AI agents are
permitted to perform and independently verify whether
those authorization decisions are enforced correctly.

The project currently includes experimental integrations
with OpenAI Codex CLI and GitHub Copilot CLI.

## How to Run

### Prerequisites

- Node.js 24.18.0 or later within version 24
- pnpm 12.8.1

### Installation

```bash
git clone https://github.com/kasimsyedanwar/permitdrift.git
cd permitdrift
pnpm install --frozen-lockfile
```

### Run Tests

```bash
pnpm test
```

The automated tests run locally without requiring AI agent
subscriptions or API credentials.

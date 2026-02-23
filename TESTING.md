# Testing

## Test Structure

| Suite | Purpose | Tests |
|-------|---------|-------|
| **Unit** (`tests/unit/`) | Pure logic, no API, no CLI | Config store, output, pagination, context, client, errors |
| **CLI smoke** (`tests/cli/smoke.test.ts`) | Minimal sanity check | Help, version |
| **CLI commands** (`tests/cli/commands.test.ts`) | All command groups registered and fail gracefully | Every subcommand help, API commands exit correctly without config |
| **CLI config** (`tests/cli/config-lifecycle.test.ts`) | Config lifecycle | set-context, use-context, view, get-contexts, current-context |
| **Integration** (`tests/integration/`) | Real Gravitee API | APIs, envs, plans, subscriptions, members, pages, policies, plugins |

## Quick Start

```bash
npm run build      # Required before tests (CLI tests need dist/)
npm run test:run  # Run everything
```

## Scripts

| Script | What it runs |
|--------|--------------|
| `npm run test` | Vitest watch mode |
| `npm run test:run` | All tests (unit + CLI + integration if credentials set) |
| `npm run test:unit` | Unit tests only |
| `npm run test:cli` | CLI tests (smoke, commands, config) |
| `npm run test:integration` | Integration tests (requires credentials) |
| `npm run test:all` | Build + all tests |
| `npm run test:ci` | Build + unit + CLI (no integration, for CI) |

## Integration Tests (Real API)

To run tests against your Gravitee instance, set:

**Option A – Bearer token:**
```bash
export GRAVITEE_TEST_URL="https://your-apim-demo.gravitee.io"   # Management API base URL
export GRAVITEE_TEST_TOKEN="Bearer your-api-token"
```

**Option B – Basic auth (e.g. local install):**
```bash
export GRAVITEE_TEST_URL="http://localhost:8083"   # Management API port (often 8083, not 8084)
export GRAVITEE_TEST_USERNAME="admin"
export GRAVITEE_TEST_PASSWORD="admin"
```

> **Note:** Port 8084 is typically the Console (web UI). The Management API is usually on port **8083**.

Optional (for non-default org/env):

```bash
export GRAVITEE_TEST_ORG="DEFAULT"      # Organization ID (default: DEFAULT)
export GRAVITEE_TEST_ENV_ID="DEFAULT"   # Environment ID (default: DEFAULT)
```

Then run:

```bash
npm run build
npm run test:integration
```

Or run all tests (integration will run when token is set):

```bash
GRAVITEE_TEST_URL="https://..." GRAVITEE_TEST_TOKEN="Bearer ..." npm run test:run
```

## What Gets Tested

### Unit tests
- Config store (load, save, contexts, setCurrentContext)
- Output utils (truncateId, colorState, formatTimestamp, renderJson, renderYaml)
- Pagination (paginateAll)
- Context resolver (env overrides, GRAVITEE_URL)
- HTTP client factory (Bearer token, Basic auth)
- Error handler (401, 403, 404, 422)

### CLI command tests
- All 9 command groups: config, apis, plans, subscriptions, members, pages, policies, envs, plugins
- Every subcommand listed in `--help`
- API-dependent commands fail with clear error when no config
- Global options (--output, --env) in help

### CLI config tests
- `config set-context` creates config file
- `config get-contexts` shows contexts
- `config current-context` prints active
- `config use-context` switches context
- `config view` masks passwords/tokens

### Integration tests (with credentials)
- `envs list` (json, table)
- `apis list` (json, yaml, table)
- `plans list`, `subscriptions list`, `members list`, `pages list`, `policies list`, `plugins list`

## CI

For CI (no secrets):

```bash
npm run test:ci
```

With credentials for full validation:

```bash
GRAVITEE_TEST_URL=... GRAVITEE_TEST_USERNAME=admin GRAVITEE_TEST_PASSWORD=admin npm run test:all
```

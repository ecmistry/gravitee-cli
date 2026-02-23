# gravitee-cli (gctl)

A CLI tool for the [Gravitee APIM Management API v2](https://gravitee-io-labs.github.io/mapi-v2-docs-openapi-apis/).

## Installation

### Prerequisites

- **Node.js** ≥ 20

### Option 1: npm (when published)

Install globally:

```bash
npm install -g gravitee-cli
```

Or run without installing via `npx`:

```bash
npx gravitee-cli apis list
```

### Option 2: From source

Clone and build:

```bash
git clone https://github.com/gravitee-io-labs/gravitee-cli-2026.git
cd gravitee-cli-2026
npm install
npm run build
```

**Run the CLI** – choose one:

- **Link globally** (install `gctl` on your PATH):
  ```bash
  npm link
  ```

- **Run directly** from the project directory:
  ```bash
  node dist/index.js apis list
  # or
  ./dist/index.js apis list
  ```

- **Add to PATH** – add this to your shell profile (`.bashrc`, `.zshrc`, etc.):
  ```bash
  export PATH="/path/to/gravitee-cli/dist:$PATH"
  alias gctl="node /path/to/gravitee-cli/dist/index.js"
  ```

### Verify installation

```bash
gctl --version
gctl --help
```

## Quick Start

1. **Configure a context** (connection to your Gravitee Management API):

```bash
gctl config set-context prod \
  --url https://apim.mycompany.com \
  --token "Bearer eyJ..."
```

2. **List your APIs**:

```bash
gctl apis list
```

3. **Switch contexts** (e.g. to a dev environment):

```bash
gctl config set-context dev --url https://apim-dev.mycompany.com --token "..."
gctl config use-context dev
gctl apis list
```

## Command Reference

### Config (`gctl config`)

| Command | Description |
|---------|-------------|
| `set-context <name>` | Create/update context (`--url`, `--token`, `--org`, `--env-id`) |
| `use-context <name>` | Switch active context |
| `current-context` | Print active context |
| `get-contexts` | List all contexts |
| `view` | Print full config (passwords masked) |

### APIs (`gctl apis`)

| Command | Description |
|---------|-------------|
| `list` | List APIs (`--page`, `--per-page`, `--all`, `--filter`, `--lifecycle`, `--label`) |
| `get <apiId>` | Get API details |
| `create --file <path>` | Create API from JSON/YAML |
| `update <apiId> --file <path>` | Update API |
| `delete <apiId>` | Delete API (`--yes` to skip confirm) |
| `start <apiId>` | Start API |
| `stop <apiId>` | Stop API |
| `deploy <apiId>` | Deploy to gateway |
| `export <apiId> [--file <path>]` | Export API definition |
| `import --file <path>` | Import from definition or OpenAPI |

### Plans (`gctl plans`)

| Command | Description |
|---------|-------------|
| `list <apiId>` | List plans |
| `get <apiId> <planId>` | Get plan details |
| `create <apiId> --file <path>` | Create plan |
| `update <apiId> <planId> --file <path>` | Update plan |
| `delete <apiId> <planId>` | Delete plan |
| `publish <apiId> <planId>` | Publish plan |
| `deprecate <apiId> <planId>` | Deprecate plan |

### Subscriptions (`gctl subscriptions`)

| Command | Description |
|---------|-------------|
| `list <apiId>` | List subscriptions (`--plan`, `--status`, `--all`) |
| `get <apiId> <subscriptionId>` | Get subscription |
| `accept <apiId> <subscriptionId> [--message]` | Accept pending |
| `reject <apiId> <subscriptionId> [--reason]` | Reject pending |

### Members (`gctl members`)

| Command | Description |
|---------|-------------|
| `list <apiId>` | List members |
| `add <apiId> --user <userId> --role <OWNER\|PRIMARY_OWNER\|USER>` | Add member |
| `remove <apiId> --user <userId>` | Remove member |

### Pages (`gctl pages`)

| Command | Description |
|---------|-------------|
| `list <apiId>` | List documentation pages |
| `create <apiId> --name <name> --type <MARKDOWN\|SWAGGER\|ASYNCAPI> [--content\|--file]` | Create page |
| `update <apiId> <pageId> [--file <path>]` | Update page |
| `delete <apiId> <pageId>` | Delete page |
| `publish <apiId> <pageId>` | Publish page |

### Policies (`gctl policies`)

| Command | Description |
|---------|-------------|
| `list <apiId>` | List flows/policies |
| `get <apiId>` | Get flows detail (JSON) |

### Environments (`gctl envs`)

| Command | Description |
|---------|-------------|
| `list` | List environments |

### Plugins (`gctl plugins`)

| Command | Description |
|---------|-------------|
| `list` | List plugins (`--type policy\|resource\|connector\|reporter`) |

## Global Flags

Available on all commands:

- `-o, --output <format>` — `table` (default), `json`, `yaml`
- `--env <context>` — Override active context
- `--org <orgId>` — Organization ID
- `--env-id <envId>` — Environment ID
- `--no-color` — Disable colour output
- `--debug` — Print raw HTTP
- `-q, --quiet` — Suppress output except errors

## Config File

Config is stored at `~/.gravitee/config.json`:

```json
{
  "currentContext": "prod",
  "contexts": {
    "prod": {
      "url": "https://apim.mycompany.com",
      "token": "Bearer eyJ...",
      "orgId": "DEFAULT",
      "envId": "DEFAULT"
    }
  }
}
```

## Environment Variables

- `GRAVITEE_URL` — Base URL (overrides config)
- `GRAVITEE_TOKEN` — Bearer token
- `GRAVITEE_ORG` — Organization ID
- `GRAVITEE_ENV` — Context name
- `GRAVITEE_ENV_ID` — Environment ID

Auth priority: `--token` flag > `GRAVITEE_TOKEN` > config file.

## Examples

```bash
# List all APIs as JSON for piping
gctl apis list -o json | jq '.[] | .name'

# List all APIs (auto-paginate)
gctl apis list --all

# Deploy and start
gctl apis deploy my-api-id
gctl apis start my-api-id

# Use a different context for one command
gctl apis list --env staging

# Export API and import elsewhere
gctl apis export my-api-id --file api.json
gctl apis import --file api.json
```

## Testing

```bash
npm run build
npm run test:run
```

See [TESTING.md](TESTING.md) for details. To run integration tests against a real Gravitee instance:

```bash
GRAVITEE_TEST_URL="https://your-apim.demo.gravitee.io" \
GRAVITEE_TEST_TOKEN="Bearer your-token" \
npm run test:integration
```

## Contributing

1. Fork and clone
2. `npm install`
3. `npm run build`
4. `npm run test:run`
5. Submit a PR

## License

MIT

# Code Review: gravitee-cli

**Reviewed:** February 2025  
**Scope:** Full codebase (src/, tests/, config)

---

## Overview

`gravitee-cli` (gctl) is a well-structured CLI for the Gravitee APIM Management API v2. The codebase is organized, typed, and test-covered. Below are findings and suggestions.

---

## Strengths

- **TypeScript strict mode** – `strict`, `strictNullChecks`, `noImplicitAny` enabled
- **Modular layout** – Commands grouped by resource (apis, plans, pages, etc.)
- **Consistent error handling** – `handleApiError` centralizes API error handling with clear messages
- **Config isolation for tests** – `GRAVITEE_CONFIG_PATH` allows tests to use isolated config
- **Auth flexibility** – Bearer token, Basic auth, env vars, and flags supported
- **Test coverage** – Unit, CLI, and integration tests across 118+ cases

---

## Issues & Recommendations

### 1. Version hardcoded (Low)

**Location:** `src/index.ts`

```ts
.version('1.0.0')
```

**Recommendation:** Read version from `package.json`:

```ts
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf-8'));
program.version(pkg.version);
```

### 2. Config path fallback (Low)

**Location:** `src/config/store.ts`

When `HOME` and `USERPROFILE` are unset, the config path becomes `./.gravitee/config.json`, which is rarely what users want.

**Recommendation:** Consider a clearer fallback or fail with a message when the expected home directory cannot be determined.

### 3. Global vs command-level options (Medium)

**Location:** `src/index.ts`, individual commands

The program defines global options (`-o`, `--output`, `--no-color`, `--debug`, `-q`, `--quiet`), but many commands also define their own `-o, --output`. Commander may not consistently propagate the global `-o` to all command handlers.

**Recommendation:** Either:
- Use shared option definitions (`utils/flags.ts`) and wire them at the program level only, or
- Explicitly pass global options from `program.opts()` into each command’s output handling.

### 4. Non-Axios errors in `handleApiError` (Low)

**Location:** `src/client/errors.ts`

For non-Axios errors, the function `throw err` instead of `process.exit(1)`. Unhandled rejections could lead to exit code 0 or unclear failures.

**Recommendation:** Ensure non-Axios errors still exit with code 1, e.g.:

```ts
console.error(err instanceof Error ? err.message : String(err));
process.exit(1);
```

### 5. Credentials stored in plain text (Info)

**Location:** `~/.gravitee/config.json`

Tokens and passwords are stored in plain text. This is common for CLIs and documented in README; `config view` masks them. No change required, but worth being aware of.

### 6. Debug mode security (Info)

**Location:** `src/client/axios.ts`

Debug mode logs `config.url` and params but not headers. This is good; be careful not to log Authorization headers if you extend debug output.

### 7. Inconsistent `--file` validation (Low)

**Location:** `src/commands/pages/update.ts`, `src/commands/plans/update.ts`

- `plans update` uses Commander’s `.requiredOption('--file', ...)`
- `pages update` checks `if (!opts.file)` manually

**Recommendation:** Prefer `.requiredOption` for consistency and earlier validation.

### 8. `parseInt` validation (Low)

**Location:** Commands using `--page`, `--per-page`, etc.

Values like `--per-page abc` yield `NaN`; `parseInt(x, 10) || 25` falls back to 25, which is acceptable. For stricter behavior, validate and fail with a clear error.

---

## Security Checklist

| Item                         | Status |
|------------------------------|--------|
| No hardcoded secrets         | ✅     |
| Tokens masked in `config view`| ✅     |
| Debug mode avoids logging tokens | ✅  |
| Basic auth via env/config     | ✅     |

---

## Test Quality

- Unit tests cover core logic (store, output, context, client, errors)
- CLI tests verify command wiring and failure modes without a real API
- Integration tests use env-based credentials and are skipped when unset

The combination of `test:ci` (no integration) and `test:all` (full suite) is well suited for CI.

---

## Summary

| Severity | Count |
|----------|-------|
| High     | 0     |
| Medium   | 1     |
| Low      | 5     |
| Info     | 2     |

The project is in good shape for production use. The most notable follow-up is clarifying how global options are used across commands; the rest are minor refinements.

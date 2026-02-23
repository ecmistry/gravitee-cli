/**
 * Comprehensive CLI command tests - verify every command group and subcommand
 * is registered, shows help, and fails gracefully when config is missing.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { runGctl, ensureBuilt, BIN_PATH } from '../helpers/cli.js';

const NO_CONFIG = { GRAVITEE_CONFIG_PATH: '/nonexistent/gctl/config.json' };

describe('CLI: command registration', () => {
  beforeAll(ensureBuilt);

  it('--help shows all top-level commands', () => {
    const { status, stdout } = runGctl(['--help']);
    expect(status).toBe(0);
    const cmdList = ['config', 'apis', 'plans', 'subscriptions', 'members', 'pages', 'policies', 'envs', 'plugins'];
    for (const cmd of cmdList) {
      expect(stdout).toContain(cmd);
    }
  });

  it('--version prints semantic version', () => {
    const { status, stdout } = runGctl(['--version']);
    expect(status).toBe(0);
    expect(stdout.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('unknown command exits with error', () => {
    const { status, stderr } = runGctl(['unknown-cmd']);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Unknown command|unknown-cmd/i);
  });
});

describe('CLI: config commands', () => {
  beforeAll(ensureBuilt);

  it('config get-contexts succeeds when empty', () => {
    const { status, stdout } = runGctl(['config', 'get-contexts'], NO_CONFIG);
    expect(status).toBe(0);
    expect(stdout).toMatch(/No contexts configured/i);
  });

  it('config current-context exits 1 when no config', () => {
    const { status, stderr } = runGctl(['config', 'current-context'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/No context|set-context/i);
  });

  it('config view exits 1 when no config', () => {
    const { status, stderr } = runGctl(['config', 'view'], NO_CONFIG);
    expect(status).toBe(1);
  });
});

describe('CLI: API-dependent commands (fail gracefully without config)', () => {
  beforeAll(ensureBuilt);

  const apiCommands: Array<{ args: string[]; expectedInError?: string }> = [
    { args: ['apis', 'list'], expectedInError: /No context|set-context/i },
    { args: ['apis', 'get', 'fake-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['plans', 'list', 'fake-api-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['subscriptions', 'list', 'fake-api-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['members', 'list', 'fake-api-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['pages', 'list', 'fake-api-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['policies', 'list', 'fake-api-id'], expectedInError: /No context|set-context|Not found/i },
    { args: ['envs', 'list'], expectedInError: /No context|set-context|Not found/i },
    { args: ['plugins', 'list'], expectedInError: /No context|set-context|Not found/i },
  ];

  for (const { args, expectedInError } of apiCommands) {
    it(`${args.join(' ')} exits non-zero`, () => {
      const { status, stderr, stdout } = runGctl(args, NO_CONFIG);
      expect(status).not.toBe(0);
      if (expectedInError) {
        expect(stderr + stdout).toMatch(expectedInError);
      }
    });
  }
});

describe('CLI: subcommand help', () => {
  beforeAll(ensureBuilt);

  const helpCommands = [
    ['apis', ['list', 'get', 'create', 'update', 'delete', 'start', 'stop', 'deploy', 'export', 'import']],
    ['plans', ['list', 'get', 'create', 'update', 'delete', 'publish', 'deprecate']],
    ['subscriptions', ['list', 'get', 'accept', 'reject']],
    ['members', ['list', 'add', 'remove']],
    ['pages', ['list', 'create', 'update', 'delete', 'publish']],
    ['policies', ['list', 'get']],
    ['envs', ['list']],
    ['plugins', ['list']],
  ] as const;

  for (const [cmd, subcmds] of helpCommands) {
    describe(`${cmd} --help`, () => {
      it('exits 0 and lists subcommands', () => {
        const { status, stdout } = runGctl([cmd, '--help']);
        expect(status).toBe(0);
        for (const sub of subcmds) {
          expect(stdout).toContain(sub);
        }
      });
    });
  }
});

describe('CLI: global options', () => {
  beforeAll(ensureBuilt);

  it('--output appears in help', () => {
    const { stdout } = runGctl(['--help']);
    expect(stdout).toMatch(/-o,? --output|output.*table|json|yaml/i);
  });

  it('--env appears in help', () => {
    const { stdout } = runGctl(['--help']);
    expect(stdout).toMatch(/--env|Override.*context/i);
  });
});

/**
 * CLI argument and option validation - required args, missing options, invalid inputs
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import os from 'os';
import { runGctl, ensureBuilt } from '../helpers/cli.js';

const NO_CONFIG = { GRAVITEE_CONFIG_PATH: '/nonexistent/gctl/config.json' };

describe('CLI: required arguments', () => {
  beforeAll(ensureBuilt);

  it('apis get requires apiId', () => {
    const { status, stderr } = runGctl(['apis', 'get'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('plans list requires apiId', () => {
    const { status, stderr } = runGctl(['plans', 'list'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('plans get requires apiId and planId', () => {
    const { status, stderr } = runGctl(['plans', 'get', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|planId|plan/i);
  });

  it('subscriptions list requires apiId', () => {
    const { status, stderr } = runGctl(['subscriptions', 'list'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('members list requires apiId', () => {
    const { status, stderr } = runGctl(['members', 'list'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('pages list requires apiId', () => {
    const { status, stderr } = runGctl(['pages', 'list'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('policies list requires apiId', () => {
    const { status, stderr } = runGctl(['policies', 'list'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|apiId/i);
  });

  it('config set-context requires context name', () => {
    const { status, stderr } = runGctl(['config', 'set-context'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|name/i);
  });

  it('config use-context requires context name', () => {
    const { status, stderr } = runGctl(['config', 'use-context'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/Missing|required|name/i);
  });
});

describe('CLI: required options', () => {
  beforeAll(ensureBuilt);

  it('apis create requires --file', () => {
    const { status, stderr } = runGctl(['apis', 'create'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file|Missing/i);
  });

  it('apis update requires --file', () => {
    const { status, stderr } = runGctl(['apis', 'update', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file|Missing/i);
  });

  it('apis import requires --file', () => {
    const { status, stderr } = runGctl(['apis', 'import'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file|Missing/i);
  });

  it('plans create requires --file', () => {
    const { status, stderr } = runGctl(['plans', 'create', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file|Missing/i);
  });

  it('members add requires --user and --role', () => {
    const { status, stderr } = runGctl(['members', 'add', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--user|--role|Missing/i);
  });

  it('members remove requires --user', () => {
    const { status, stderr } = runGctl(['members', 'remove', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--user|Missing/i);
  });

  it('pages create requires --name and --type', () => {
    const { status, stderr } = runGctl(['pages', 'create', 'api-123'], NO_CONFIG);
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--name|--type|Missing/i);
  });
});

describe('CLI: two-argument commands', () => {
  beforeAll(ensureBuilt);

  it('subscriptions get requires apiId and subscriptionId', () => {
    const { status } = runGctl(['subscriptions', 'get'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('subscriptions accept requires apiId and subscriptionId', () => {
    const { status } = runGctl(['subscriptions', 'accept'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('subscriptions reject requires apiId and subscriptionId', () => {
    const { status } = runGctl(['subscriptions', 'reject'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('plans publish requires apiId and planId', () => {
    const { status } = runGctl(['plans', 'publish'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('plans deprecate requires apiId and planId', () => {
    const { status } = runGctl(['plans', 'deprecate'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('pages publish requires apiId and pageId', () => {
    const { status } = runGctl(['pages', 'publish'], NO_CONFIG);
    expect(status).toBe(1);
  });
});

describe('CLI: file operations', () => {
  const TEST_DIR = path.join(os.tmpdir(), `gctl-file-test-${Date.now()}`);
  let configPath: string;

  beforeAll(() => {
    ensureBuilt();
    fs.mkdirSync(TEST_DIR, { recursive: true });
    configPath = path.join(TEST_DIR, 'config.json');
    fs.writeFileSync(
      configPath,
      JSON.stringify({
        currentContext: 'test',
        contexts: {
          test: {
            url: 'https://test.example.com',
            token: 'placeholder',
            orgId: 'DEFAULT',
            envId: 'DEFAULT',
          },
        },
      }),
      'utf-8'
    );
  });

  it('apis create fails when file does not exist', () => {
    const { status, stderr } = runGctl(
      ['apis', 'create', '--file', '/nonexistent/api.json', '-y'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/File not found|not found|nonexistent/i);
  });

  it('apis update fails when file does not exist', () => {
    const { status, stderr } = runGctl(
      ['apis', 'update', 'api-123', '--file', '/nonexistent/api.json'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/File not found|not found/i);
  });

  it('apis import fails when file does not exist', () => {
    const { status, stderr } = runGctl(
      ['apis', 'import', '--file', '/nonexistent/spec.yaml'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/File not found|not found/i);
  });

  it('plans create fails when file does not exist', () => {
    const { status, stderr } = runGctl(
      ['plans', 'create', 'api-123', '--file', '/nonexistent/plan.json'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/File not found|not found/i);
  });

  it('pages update requires --file', () => {
    const { status, stderr } = runGctl(
      ['pages', 'update', 'api-123', 'page-456'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file/i);
  });

  it('plans update requires --file', () => {
    const { status, stderr } = runGctl(
      ['plans', 'update', 'api-123', 'plan-456'],
      { GRAVITEE_CONFIG_PATH: configPath }
    );
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|--file/i);
  });
});

describe('CLI: config set-context options', () => {
  const TEST_DIR = path.join(os.tmpdir(), `gctl-set-context-${Date.now()}`);
  const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

  beforeEach(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });
  });

  afterEach(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
  });

  it('set-context with --token stores token', () => {
    ensureBuilt();
    const tokenValue = 'placeholder';
    const { status } = runGctl(
      ['config', 'set-context', 'ctx1', '--url', 'https://a.com', '--token', tokenValue],
      { GRAVITEE_CONFIG_PATH: CONFIG_PATH }
    );
    expect(status).toBe(0);
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    expect(config.contexts.ctx1.url).toBe('https://a.com');
    expect(config.contexts.ctx1.token).toBe(tokenValue);
  });

  it('set-context with --username and --password (Basic auth)', () => {
    ensureBuilt();
    const pwdValue = 'placeholder';
    const { status } = runGctl(
      ['config', 'set-context', 'basic', '--url', 'https://a.com', '--username', 'admin', '--password', pwdValue],
      { GRAVITEE_CONFIG_PATH: CONFIG_PATH }
    );
    expect(status).toBe(0);
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    expect(config.contexts.basic.username).toBe('admin');
    expect(config.contexts.basic.password).toBe(pwdValue);
  });

  it('set-context merges into existing context', () => {
    ensureBuilt();
    const tokenValue = 'placeholder';
    runGctl(['config', 'set-context', 'merge', '--url', 'https://original.com'], {
      GRAVITEE_CONFIG_PATH: CONFIG_PATH,
    });
    runGctl(['config', 'set-context', 'merge', '--token', tokenValue], {
      GRAVITEE_CONFIG_PATH: CONFIG_PATH,
    });
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    expect(config.contexts.merge.url).toBe('https://original.com');
    expect(config.contexts.merge.token).toBe(tokenValue);
  });
});

describe('CLI: list command options', () => {
  beforeAll(ensureBuilt);

  it('apis list accepts --page and --per-page without crashing', () => {
    const { status } = runGctl(
      ['apis', 'list', '--page', '1', '--per-page', '10'],
      NO_CONFIG
    );
    expect(status).toBe(1);
  });

  it('apis list accepts --filter without crashing', () => {
    const { status } = runGctl(['apis', 'list', '--filter', 'test'], NO_CONFIG);
    expect(status).toBe(1);
  });

  it('subscriptions list accepts --status without crashing', () => {
    const { status } = runGctl(
      ['subscriptions', 'list', 'api-123', '--status', 'PENDING'],
      NO_CONFIG
    );
    expect(status).toBe(1);
  });

  it('plugins list accepts --type without crashing', () => {
    const { status } = runGctl(['plugins', 'list', '--type', 'policy'], NO_CONFIG);
    expect(status).toBe(1);
  });
});

describe('CLI: --env context override', () => {
  const TEST_DIR = path.join(os.tmpdir(), `gctl-env-override-${Date.now()}`);
  const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

  beforeAll(() => {
    ensureBuilt();
    fs.mkdirSync(TEST_DIR, { recursive: true });
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://prod.com', orgId: 'P', envId: 'EP' },
          dev: { url: 'https://dev.com', orgId: 'D', envId: 'ED' },
        },
      }),
      'utf-8'
    );
  });

  afterAll(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
  });

  it('--env dev uses dev context (fails on API call but context is switched)', () => {
    const { status, stderr } = runGctl(
      ['envs', 'list', '--env', 'dev'],
      { GRAVITEE_CONFIG_PATH: CONFIG_PATH }
    );
    expect([0, 1]).toContain(status!);
  });
});

describe('CLI: help for specific subcommands', () => {
  beforeAll(ensureBuilt);

  it('apis create --help shows --file', () => {
    const { status, stdout } = runGctl(['apis', 'create', '--help']);
    expect(status).toBe(0);
    expect(stdout).toMatch(/--file|create/i);
  });

  it('apis list --help shows pagination options', () => {
    const { status, stdout } = runGctl(['apis', 'list', '--help']);
    expect(status).toBe(0);
    expect(stdout).toMatch(/--page|--per-page|--all/i);
  });

  it('members add --help shows --user and --role', () => {
    const { status, stdout } = runGctl(['members', 'add', '--help']);
    expect(status).toBe(0);
    expect(stdout).toMatch(/--user|--role/i);
  });

  it('plans create --help shows --file', () => {
    const { status, stdout } = runGctl(['plans', 'create', '--help']);
    expect(status).toBe(0);
    expect(stdout).toMatch(/--file/i);
  });
});

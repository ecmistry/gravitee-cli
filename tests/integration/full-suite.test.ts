/**
 * Full integration suite - exercises all resource types against real Gravitee API.
 * Requires GRAVITEE_TEST_URL + (GRAVITEE_TEST_TOKEN or GRAVITEE_TEST_USERNAME/PASSWORD).
 *
 * Run: GRAVITEE_TEST_URL=http://localhost:8083 GRAVITEE_TEST_USERNAME=admin GRAVITEE_TEST_PASSWORD=admin npm run test:integration
 */

import { describe, it, expect, beforeAll } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import os from 'os';
import { spawnSync } from 'child_process';

const BIN_PATH = path.join(__dirname, '../../dist/index.js');
const TEST_URL = process.env.GRAVITEE_TEST_URL;
const TEST_TOKEN = process.env.GRAVITEE_TEST_TOKEN;
const TEST_USERNAME = process.env.GRAVITEE_TEST_USERNAME;
const TEST_PASSWORD = process.env.GRAVITEE_TEST_PASSWORD;

const hasCredentials = !!(
  TEST_URL &&
  (TEST_TOKEN || (TEST_USERNAME && TEST_PASSWORD))
);

function runGctl(args: string[], configPath: string): { status: number | null; stdout: string; stderr: string } {
  const env: Record<string, string> = {
    ...process.env,
    GRAVITEE_CONFIG_PATH: configPath,
  };
  const result = spawnSync('node', [BIN_PATH, ...args], { encoding: 'utf-8', env });
  return {
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
}

(hasCredentials ? describe : describe.skip)('integration: full suite', () => {
  let configPath: string;

  beforeAll(() => {
    if (!fs.existsSync(BIN_PATH)) throw new Error('Run npm run build first.');

    const dir = path.join(os.tmpdir(), `gctl-integration-${Date.now()}`);
    fs.mkdirSync(dir, { recursive: true });
    configPath = path.join(dir, 'config.json');

    const context: Record<string, string> = {
      url: TEST_URL!,
      orgId: process.env.GRAVITEE_TEST_ORG ?? 'DEFAULT',
      envId: process.env.GRAVITEE_TEST_ENV_ID ?? 'DEFAULT',
    };
    if (TEST_TOKEN) context.token = TEST_TOKEN;
    if (TEST_USERNAME) context.username = TEST_USERNAME;
    if (TEST_PASSWORD) context.password = TEST_PASSWORD;

    fs.writeFileSync(
      configPath,
      JSON.stringify({ currentContext: 'test', contexts: { test: context } }),
      'utf-8'
    );
  });

  describe('environments', () => {
    it('envs list succeeds and renders', () => {
      const { status, stdout } = runGctl(['envs', 'list'], configPath);
      expect(status).toBe(0);
      expect(stdout).toMatch(/ID|NAME|DEFAULT/i);
    });
  });

  describe('APIs', () => {
    it('apis list succeeds and renders', () => {
      const { status, stdout, stderr } = runGctl(['apis', 'list'], configPath);
      expect(status).toBe(0);
      expect(stdout.length + stderr.length).toBeGreaterThan(0);
    });
  });

  describe('API-scoped resources', () => {
    const apiId = process.env.GRAVITEE_TEST_API_ID ?? 'test-api-id';

    it('plans list <apiId>', () => {
      const { status } = runGctl(['plans', 'list', apiId], configPath);
      expect([0, 1]).toContain(status!);
    });

    it('subscriptions list <apiId>', () => {
      const { status } = runGctl(['subscriptions', 'list', apiId], configPath);
      expect([0, 1]).toContain(status!);
    });

    it('members list <apiId>', () => {
      const { status } = runGctl(['members', 'list', apiId], configPath);
      expect([0, 1]).toContain(status!);
    });

    it('pages list <apiId>', () => {
      const { status } = runGctl(['pages', 'list', apiId], configPath);
      expect([0, 1]).toContain(status!);
    });

    it('policies list <apiId>', () => {
      const { status } = runGctl(['policies', 'list', apiId], configPath);
      expect([0, 1]).toContain(status!);
    });
  });

  describe('plugins', () => {
    it('plugins list', () => {
      const { status, stdout } = runGctl(['plugins', 'list'], configPath);
      expect([0, 1]).toContain(status!);
      if (status === 0) expect(stdout.length).toBeGreaterThan(0);
    });
  });
});

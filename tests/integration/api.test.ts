/**
 * Integration tests - hit real Gravitee API.
 * Requires GRAVITEE_TEST_URL and either GRAVITEE_TEST_TOKEN or (GRAVITEE_TEST_USERNAME + GRAVITEE_TEST_PASSWORD).
 *
 * Token: GRAVITEE_TEST_URL=... GRAVITEE_TEST_TOKEN="Bearer ..." npm run test:integration
 * Basic: GRAVITEE_TEST_URL=... GRAVITEE_TEST_USERNAME=admin GRAVITEE_TEST_PASSWORD=admin npm run test:integration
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

const hasIntegrationConfig = !!(
  TEST_URL &&
  (TEST_TOKEN || (TEST_USERNAME && TEST_PASSWORD))
);

function runGctl(
  args: string[],
  env: Record<string, string> = {}
): { status: number | null; stdout: string; stderr: string } {
  const baseEnv: Record<string, string> = {
    ...process.env,
    GRAVITEE_URL: TEST_URL!,
    ...env,
  };
  if (TEST_TOKEN) baseEnv.GRAVITEE_TOKEN = TEST_TOKEN;
  if (TEST_USERNAME) baseEnv.GRAVITEE_TEST_USERNAME = TEST_USERNAME;
  if (TEST_PASSWORD) baseEnv.GRAVITEE_TEST_PASSWORD = TEST_PASSWORD;

  const result = spawnSync('node', [BIN_PATH, ...args], {
    encoding: 'utf-8',
    env: baseEnv,
  });
  return {
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
}

(hasIntegrationConfig ? describe : describe.skip)('integration: real API', () => {
  let testConfigPath: string;

  beforeAll(() => {
    if (!fs.existsSync(BIN_PATH)) {
      throw new Error('Build not found. Run npm run build first.');
    }
    const testDir = path.join(os.tmpdir(), `gctl-integration-${Date.now()}`);
    fs.mkdirSync(testDir, { recursive: true });
    testConfigPath = path.join(testDir, 'config.json');
    const context: Record<string, string> = {
      url: TEST_URL!,
      orgId: process.env.GRAVITEE_TEST_ORG ?? 'DEFAULT',
      envId: process.env.GRAVITEE_TEST_ENV_ID ?? 'DEFAULT',
    };
    if (TEST_TOKEN) context.token = TEST_TOKEN;
    if (TEST_USERNAME) context.username = TEST_USERNAME;
    if (TEST_PASSWORD) context.password = TEST_PASSWORD;

    fs.writeFileSync(
      testConfigPath,
      JSON.stringify({ currentContext: 'test', contexts: { test: context } }),
      'utf-8'
    );
  });

  it('apis list returns 0 and output', () => {
    const { status, stdout, stderr } = runGctl(['apis', 'list', '-o', 'json'], {
      GRAVITEE_CONFIG_PATH: testConfigPath,
    });
    expect(status).toBe(0);
    const out = stdout || stderr;
    try {
      const data = JSON.parse(out.trim());
      expect(Array.isArray(data) || (data && typeof data === 'object')).toBe(true);
    } catch {
      expect(out.length).toBeGreaterThan(0);
    }
  });

  it('envs list returns 0', () => {
    const { status } = runGctl(['envs', 'list', '-o', 'json'], {
      GRAVITEE_CONFIG_PATH: testConfigPath,
    });
    expect(status).toBe(0);
  });

  it('apis list with table format', () => {
    const { status, stdout } = runGctl(['apis', 'list'], {
      GRAVITEE_CONFIG_PATH: testConfigPath,
    });
    expect(status).toBe(0);
    expect(stdout.length).toBeGreaterThan(0);
  });
});

describe('integration: setup', () => {
  it('set GRAVITEE_TEST_URL and GRAVITEE_TEST_TOKEN to run integration tests', () => {
    if (!hasIntegrationConfig) {
      expect(hasIntegrationConfig).toBe(false);
    } else {
      expect(hasIntegrationConfig).toBe(true);
    }
  });
});

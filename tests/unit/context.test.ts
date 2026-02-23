/**
 * Unit tests for context resolver (with mocked config)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as path from 'path';
import * as fs from 'fs';
import os from 'os';
import { resolveContext } from '../../src/utils/context.js';

const TEST_DIR = path.join(os.tmpdir(), `gctl-context-test-${Date.now()}`);
const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

describe('resolveContext', () => {
  beforeEach(() => {
    fs.mkdirSync(TEST_DIR, { recursive: true });
    process.env.GRAVITEE_CONFIG_PATH = CONFIG_PATH;
  });

  afterEach(() => {
    delete process.env.GRAVITEE_CONFIG_PATH;
    delete process.env.GRAVITEE_URL;
    delete process.env.GRAVITEE_TOKEN;
    delete process.env.GRAVITEE_ORG;
    delete process.env.GRAVITEE_ENV_ID;
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
  });

  it('exits when no config and no GRAVITEE_URL', () => {
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('exit');
    }) as () => never);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => resolveContext()).toThrow('exit');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No context configured'));

    exitSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it('uses GRAVITEE_URL when no config', () => {
    process.env.GRAVITEE_URL = 'https://test.example.com';
    process.env.GRAVITEE_TOKEN = 'Bearer xyz';

    const ctx = resolveContext();
    expect(ctx.url).toBe('https://test.example.com');
    expect(ctx.envId).toBe('DEFAULT');
    expect(ctx.orgId).toBe('DEFAULT');
  });

  it('uses config when available', () => {
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: {
            url: 'https://apim.example.com',
            token: 't1',
            orgId: 'ORG1',
            envId: 'ENV1',
          },
        },
      }),
      'utf-8'
    );

    const ctx = resolveContext();
    expect(ctx.url).toBe('https://apim.example.com');
    expect(ctx.envId).toBe('ENV1');
    expect(ctx.orgId).toBe('ORG1');
  });

  it('opts override config', () => {
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://a.com', orgId: 'O1', envId: 'E1' },
        },
      }),
      'utf-8'
    );

    const ctx = resolveContext({ org: 'O2', envId: 'E2' });
    expect(ctx.orgId).toBe('O2');
    expect(ctx.envId).toBe('E2');
  });

  it('opts.env switches context', () => {
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://prod.com' },
          dev: { url: 'https://dev.com', envId: 'DEV' },
        },
      }),
      'utf-8'
    );

    const ctx = resolveContext({ env: 'dev' });
    expect(ctx.url).toBe('https://dev.com');
    expect(ctx.envId).toBe('DEV');
  });
});

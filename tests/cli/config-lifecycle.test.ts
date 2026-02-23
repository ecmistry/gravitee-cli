/**
 * Config lifecycle tests - set-context, use-context, view, get-contexts
 * Uses temp config file, no API required.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import os from 'os';
import { runGctl, ensureBuilt } from '../helpers/cli.js';

const TEST_DIR = path.join(os.tmpdir(), `gctl-config-lifecycle-${Date.now()}`);
const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

describe('CLI: config lifecycle', () => {
  beforeEach(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });
  });

  afterEach(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
  });

  const env = () => ({ GRAVITEE_CONFIG_PATH: CONFIG_PATH });

  it('set-context creates config and context', () => {
    ensureBuilt();

    const { status, stdout } = runGctl(
      ['config', 'set-context', 'dev', '--url', 'https://dev.example.com', '--token', 'test-token'],
      env()
    );
    expect(status).toBe(0);
    expect(stdout).toMatch(/saved|dev/i);

    expect(fs.existsSync(CONFIG_PATH)).toBe(true);
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    expect(config.contexts.dev).toBeDefined();
    expect(config.contexts.dev.url).toBe('https://dev.example.com');
    expect(config.contexts.dev.token).toBe('test-token');
  });

  it('set-context requires at least one option', () => {
    ensureBuilt();

    const { status, stderr } = runGctl(['config', 'set-context', 'empty'], env());
    expect(status).toBe(1);
    expect(stderr).toMatch(/required|option/i);
  });

  it('get-contexts shows configured contexts', () => {
    ensureBuilt();

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://prod.example.com', orgId: 'DEFAULT', envId: 'DEFAULT' },
          dev: { url: 'https://dev.example.com', orgId: 'DEFAULT', envId: 'DEFAULT' },
        },
      }),
      'utf-8'
    );

    const { status, stdout } = runGctl(['config', 'get-contexts'], env());
    expect(status).toBe(0);
    expect(stdout).toContain('prod');
    expect(stdout).toContain('dev');
    expect(stdout).toMatch(/CONTEXT|URL/i);
  });

  it('current-context prints active context', () => {
    ensureBuilt();

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: { prod: { url: 'https://prod.example.com' } },
      }),
      'utf-8'
    );

    const { status, stdout } = runGctl(['config', 'current-context'], env());
    expect(status).toBe(0);
    expect(stdout.trim()).toBe('prod');
  });

  it('use-context switches active context', () => {
    ensureBuilt();

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://prod.example.com' },
          dev: { url: 'https://dev.example.com' },
        },
      }),
      'utf-8'
    );

    const { status: s1 } = runGctl(['config', 'use-context', 'dev'], env());
    expect(s1).toBe(0);

    const { status: s2, stdout } = runGctl(['config', 'current-context'], env());
    expect(s2).toBe(0);
    expect(stdout.trim()).toBe('dev');
  });

  it('use-context fails for nonexistent context', () => {
    ensureBuilt();

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({ currentContext: 'prod', contexts: { prod: { url: 'https://a.com' } } }),
      'utf-8'
    );

    const { status, stderr } = runGctl(['config', 'use-context', 'nonexistent'], env());
    expect(status).toBe(1);
    expect(stderr).toMatch(/does not exist|nonexistent/i);
  });

  it('view prints config with masked secrets', () => {
    ensureBuilt();

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify({
        currentContext: 'prod',
        contexts: {
          prod: { url: 'https://prod.example.com', token: 'secret123', password: 'secret456' },
        },
      }),
      'utf-8'
    );

    const { status, stdout } = runGctl(['config', 'view'], env());
    expect(status).toBe(0);
    expect(stdout).toContain('prod');
    expect(stdout).toContain('https://prod.example.com');
    expect(stdout).not.toContain('secret123');
    expect(stdout).not.toContain('secret456');
  });
});

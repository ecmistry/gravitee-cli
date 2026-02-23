/**
 * Unit tests for config store using GRAVITEE_CONFIG_PATH
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import os from 'os';
import {
  loadConfig,
  saveConfig,
  getContext,
  getCurrentContext,
  setContext,
  setCurrentContext,
  getConfigPath,
} from '../../src/config/store.js';

const TEST_DIR = path.join(os.tmpdir(), `gctl-config-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

describe('config store', () => {
  const origEnv = process.env.GRAVITEE_CONFIG_PATH;

  beforeEach(() => {
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });
    process.env.GRAVITEE_CONFIG_PATH = CONFIG_PATH;
  });

  afterEach(() => {
    if (origEnv !== undefined) process.env.GRAVITEE_CONFIG_PATH = origEnv;
    else delete process.env.GRAVITEE_CONFIG_PATH;
    if (fs.existsSync(TEST_DIR)) fs.rmSync(TEST_DIR, { recursive: true });
  });

  it('getConfigPath returns overridden path', () => {
    expect(getConfigPath()).toBe(CONFIG_PATH);
  });

  it('loadConfig returns null when file does not exist', () => {
    expect(loadConfig()).toBeNull();
  });

  it('saveConfig and loadConfig round-trip', () => {
    const config = {
      currentContext: 'prod',
      contexts: {
        prod: {
          url: 'https://apim.example.com',
          token: 'test-token',
          orgId: 'DEFAULT',
          envId: 'DEFAULT',
        },
      },
    };
    saveConfig(config);
    const loaded = loadConfig();
    expect(loaded).toEqual(config);
  });

  it('getContext returns context by name', () => {
    saveConfig({
      currentContext: 'prod',
      contexts: {
        prod: { url: 'https://a.com' },
        dev: { url: 'https://b.com' },
      },
    });
    expect(getContext('prod')).toMatchObject({ url: 'https://a.com' });
    expect(getContext('dev')).toMatchObject({ url: 'https://b.com' });
    expect(getContext('missing')).toBeNull();
  });

  it('getCurrentContext returns active context', () => {
    saveConfig({
      currentContext: 'dev',
      contexts: {
        dev: { url: 'https://dev.example.com' },
      },
    });
    expect(getCurrentContext()).toMatchObject({ url: 'https://dev.example.com' });
  });

  it('getCurrentContext returns null when no current', () => {
    saveConfig({ currentContext: '', contexts: {} });
    expect(getCurrentContext()).toBeNull();
  });

  it('setContext creates new context', () => {
    saveConfig({ currentContext: 'x', contexts: {} });
    setContext('x', { url: 'https://x.com', token: 't1' });
    expect(getContext('x')).toMatchObject({ url: 'https://x.com', token: 't1' });
  });

  it('setContext merges into existing context', () => {
    saveConfig({
      currentContext: 'x',
      contexts: { x: { url: 'https://x.com' } },
    });
    setContext('x', { token: 'new-token' });
    expect(getContext('x')).toMatchObject({ url: 'https://x.com', token: 'new-token' });
  });

  it('setCurrentContext switches active context', () => {
    saveConfig({
      currentContext: 'a',
      contexts: {
        a: { url: 'https://a.com' },
        b: { url: 'https://b.com' },
      },
    });
    setCurrentContext('b');
    expect(loadConfig()?.currentContext).toBe('b');
  });

  it('setCurrentContext throws when context does not exist', () => {
    saveConfig({ currentContext: 'a', contexts: { a: { url: 'https://a.com' } } });
    expect(() => setCurrentContext('nonexistent')).toThrow('does not exist');
  });

  it('setCurrentContext throws when no config', () => {
    expect(loadConfig()).toBeNull();
    expect(() => setCurrentContext('x')).toThrow('No config file');
  });
});

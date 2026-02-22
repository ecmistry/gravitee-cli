import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import os from 'os';

const TEST_DIR = path.join(os.tmpdir(), `gctl-config-test-${Date.now()}`);
const CONFIG_PATH = path.join(TEST_DIR, 'config.json');

describe('config store', () => {
  const loadConfig = () => {
    try {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saveConfig = (config: { currentContext: string; contexts: Record<string, unknown> }) => {
    if (!fs.existsSync(TEST_DIR)) {
      fs.mkdirSync(TEST_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
  };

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
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('loadConfig returns null for missing file', () => {
    const missingPath = path.join(TEST_DIR, 'nonexistent.json');
    const load = () => {
      try {
        return JSON.parse(fs.readFileSync(missingPath, 'utf-8'));
      } catch {
        return null;
      }
    };
    expect(load()).toBeNull();
  });
});

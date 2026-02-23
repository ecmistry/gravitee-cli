/**
 * Read/write config at ~/.gravitee/config.json
 * Uses fs for sync operations (CLI needs immediate config access)
 * Override with GRAVITEE_CONFIG_PATH env var for testing.
 */

import * as fs from 'fs';
import * as path from 'path';
import type { GraviteeConfig, GraviteeContext } from './types.js';

function getConfigPathValue(): string {
  if (process.env.GRAVITEE_CONFIG_PATH) {
    return process.env.GRAVITEE_CONFIG_PATH;
  }
  const dir = path.join(
    process.env.HOME || process.env.USERPROFILE || '.',
    '.gravitee'
  );
  return path.join(dir, 'config.json');
}

export function getConfigPath(): string {
  return getConfigPathValue();
}

export function loadConfig(): GraviteeConfig | null {
  try {
    const configPath = getConfigPathValue();
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw) as GraviteeConfig;
  } catch {
    return null;
  }
}

export function saveConfig(config: GraviteeConfig): void {
  const configPath = getConfigPathValue();
  const dir = path.dirname(configPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

export function getContext(name: string): GraviteeContext | null {
  const config = loadConfig();
  if (!config?.contexts?.[name]) return null;
  return config.contexts[name];
}

export function getCurrentContext(): GraviteeContext | null {
  const config = loadConfig();
  if (!config?.currentContext) return null;
  return getContext(config.currentContext);
}

export function setContext(
  name: string,
  context: Partial<GraviteeContext>
): void {
  const config = loadConfig() || {
    currentContext: name,
    contexts: {},
  };
  config.contexts[name] = {
    ...(config.contexts[name] || {}),
    ...context,
  };
  saveConfig(config);
}

export function setCurrentContext(name: string): void {
  const config = loadConfig();
  if (!config) throw new Error('No config file. Run gctl config set-context first.');
  if (!config.contexts[name]) throw new Error(`Context "${name}" does not exist.`);
  config.currentContext = name;
  saveConfig(config);
}

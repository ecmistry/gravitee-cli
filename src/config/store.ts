/**
 * Read/write config at ~/.gravitee/config.json
 * Uses fs for sync operations (CLI needs immediate config access)
 */

import * as fs from 'fs';
import * as path from 'path';
import type { GraviteeConfig, GraviteeContext } from './types.js';

const GRAVITEE_DIR = path.join(
  process.env.HOME || process.env.USERPROFILE || '.',
  '.gravitee'
);
const CONFIG_PATH = path.join(GRAVITEE_DIR, 'config.json');

export function getConfigPath(): string {
  return CONFIG_PATH;
}

export function loadConfig(): GraviteeConfig | null {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw) as GraviteeConfig;
  } catch {
    return null;
  }
}

export function saveConfig(config: GraviteeConfig): void {
  if (!fs.existsSync(GRAVITEE_DIR)) {
    fs.mkdirSync(GRAVITEE_DIR, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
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

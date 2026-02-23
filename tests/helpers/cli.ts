/**
 * Shared CLI test helper - spawn gctl and capture output
 */

import { spawnSync } from 'child_process';
import * as path from 'path';

export const BIN_PATH = path.join(__dirname, '../../dist/index.js');

export interface RunResult {
  status: number | null;
  stdout: string;
  stderr: string;
  combined: string;
}

export function runGctl(
  args: string[],
  env: Record<string, string> = {}
): RunResult {
  const result = spawnSync('node', [BIN_PATH, ...args], {
    encoding: 'utf-8',
    env: { ...process.env, ...env },
  });
  const stdout = result.stdout ?? '';
  const stderr = result.stderr ?? '';
  return {
    status: result.status,
    stdout,
    stderr,
    combined: stdout + stderr,
  };
}

export function ensureBuilt(): void {
  const fs = require('fs');
  if (!fs.existsSync(BIN_PATH)) {
    throw new Error(`Build not found at ${BIN_PATH}. Run: npm run build`);
  }
}

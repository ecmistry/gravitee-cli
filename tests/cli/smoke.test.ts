/**
 * Minimal smoke tests - quick sanity check that CLI runs
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { runGctl, ensureBuilt } from '../helpers/cli.js';

describe('CLI smoke', () => {
  beforeAll(ensureBuilt);

  it('gctl --help', () => {
    const { status, stdout } = runGctl(['--help']);
    expect(status).toBe(0);
    expect(stdout).toContain('Usage: gctl');
  });

  it('gctl --version', () => {
    const { status, stdout } = runGctl(['--version']);
    expect(status).toBe(0);
    expect(stdout).toMatch(/\d+\.\d+\.\d+/);
  });
});

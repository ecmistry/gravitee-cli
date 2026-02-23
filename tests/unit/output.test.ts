/**
 * Unit tests for output utils
 */

import { describe, it, expect, vi } from 'vitest';
import {
  truncateId,
  formatTimestamp,
  colorState,
  renderTable,
  renderJson,
  renderYaml,
} from '../../src/utils/output.js';

describe('output utils', () => {
  describe('truncateId', () => {
    it('truncates long ids to default 8 chars', () => {
      expect(truncateId('abc123456789')).toBe('abc12345');
    });
    it('keeps short ids as-is', () => {
      expect(truncateId('short')).toBe('short');
    });
    it('handles exact length', () => {
      expect(truncateId('12345678', 8)).toBe('12345678');
    });
    it('returns - for empty or invalid', () => {
      expect(truncateId('')).toBe('-');
      expect(truncateId(undefined as unknown as string)).toBe('-');
    });
  });

  describe('colorState', () => {
    it('returns state unchanged when noColor=true', () => {
      expect(colorState('PUBLISHED', true)).toBe('PUBLISHED');
      expect(colorState('DEPRECATED', true)).toBe('DEPRECATED');
    });
    it('returns string containing state when noColor=false', () => {
      const result = colorState('PUBLISHED', false);
      expect(result).toContain('PUBLISHED');
    });
  });

  describe('formatTimestamp', () => {
    it('formats recent timestamp', () => {
      const recent = new Date(Date.now() - 60000).toISOString();
      expect(formatTimestamp(recent, true)).toMatch(/minute|ago/i);
    });
    it('returns - for undefined', () => {
      expect(formatTimestamp(undefined, true)).toBe('-');
    });
  });

  describe('renderJson', () => {
    it('outputs pretty-printed JSON', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => {});
      renderJson({ a: 1, b: [2, 3] });
      expect(log).toHaveBeenCalledWith(expect.stringContaining('"a": 1'));
      log.mockRestore();
    });
  });

  describe('renderYaml', () => {
    it('outputs YAML', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => {});
      renderYaml({ a: 1 });
      expect(log).toHaveBeenCalledWith(expect.stringMatching(/a:\s*1/));
      log.mockRestore();
    });
  });

  describe('renderTable', () => {
    it('is used by CLI (covered by smoke tests)', () => {
      // renderTable uses chalk + cli-table3; full flow tested in tests/cli/smoke.test.ts
      expect(typeof renderTable).toBe('function');
    });
  });
});

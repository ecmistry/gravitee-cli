import { describe, it, expect, vi, beforeEach } from 'vitest';
import { truncateId, colorState, formatTimestamp } from '../src/utils/output.js';
import { paginateAll } from '../src/utils/pagination.js';

describe('output utils', () => {
  it('truncateId shortens long ids', () => {
    expect(truncateId('abc123456789', 8)).toBe('abc12345');
    expect(truncateId('short', 8)).toBe('short');
  });

  it('colorState returns coloured state (noColor=true)', () => {
    expect(colorState('PUBLISHED', true)).toBe('PUBLISHED');
    expect(colorState('DEPRECATED', true)).toBe('DEPRECATED');
  });

  it('formatTimestamp formats dates', () => {
    const recent = new Date(Date.now() - 60000).toISOString();
    expect(formatTimestamp(recent, true)).toContain('minute');
  });
});

describe('pagination', () => {
  it('paginateAll fetches all pages', async () => {
    const fn = vi.fn();
    fn.mockResolvedValueOnce({ data: [1, 2], pagination: { page: 1, perPage: 2, totalCount: 5, totalPages: 3 } });
    fn.mockResolvedValueOnce({ data: [3, 4], pagination: { page: 2, perPage: 2, totalCount: 5, totalPages: 3 } });
    fn.mockResolvedValueOnce({ data: [5], pagination: { page: 3, perPage: 2, totalCount: 5, totalPages: 3 } });

    const result = await paginateAll(fn, 2);
    expect(result).toEqual([1, 2, 3, 4, 5]);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('paginateAll stops when page returns fewer than perPage', async () => {
    const fn = vi.fn();
    fn.mockResolvedValueOnce({
      data: [1, 2],
      pagination: { page: 1, perPage: 2, totalCount: 3, totalPages: 2 },
    });
    fn.mockResolvedValueOnce({
      data: [3],
      pagination: { page: 2, perPage: 2, totalCount: 3, totalPages: 2 },
    });

    const result = await paginateAll(fn, 2);
    expect(result).toEqual([1, 2, 3]);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

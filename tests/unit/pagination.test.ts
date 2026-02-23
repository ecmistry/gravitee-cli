/**
 * Unit tests for pagination
 */

import { describe, it, expect, vi } from 'vitest';
import { paginateAll } from '../../src/utils/pagination.js';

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

  it('paginateAll handles multi-page with totalPages', async () => {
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
  });

  it('returns empty when no data', async () => {
    const fn = vi.fn().mockResolvedValue({ data: [], pagination: { totalPages: 0 } });
    const result = await paginateAll(fn, 25);
    expect(result).toEqual([]);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('returns single page', async () => {
    const fn = vi.fn().mockResolvedValue({
      data: [{ id: '1' }],
      pagination: { page: 1, perPage: 25, totalCount: 1, totalPages: 1 },
    });
    const result = await paginateAll(fn, 25);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ id: '1' });
  });
});

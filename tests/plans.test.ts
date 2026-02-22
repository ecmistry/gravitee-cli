import { describe, it, expect } from 'vitest';
import { paginateAll } from '../src/utils/pagination.js';

describe('pagination for plans', () => {
  it('returns empty when no data', async () => {
    const fn = async () => ({ data: [], pagination: { totalPages: 0 } });
    const result = await paginateAll(fn, 25);
    expect(result).toEqual([]);
  });

  it('returns single page of results', async () => {
    const fn = async () => ({
      data: [{ id: '1', name: 'Plan A' }],
      pagination: { page: 1, perPage: 25, totalCount: 1, totalPages: 1 },
    });
    const result = await paginateAll(fn, 25);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: '1', name: 'Plan A' });
  });
});

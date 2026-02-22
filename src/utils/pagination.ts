/**
 * Auto-paginate list responses for --all flag.
 */

export interface PaginatedResponse<T> {
  data: T[];
  pagination?: {
    page: number;
    perPage: number;
    totalCount?: number;
    totalPages?: number;
  };
}

export async function paginateAll<T>(
  fn: (page: number, perPage: number) => Promise<PaginatedResponse<T>>,
  perPage = 25
): Promise<T[]> {
  const results: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const res = await fn(page, perPage);
    results.push(...(res.data || []));
    const p = res.pagination;
    if (p) {
      totalPages = p.totalPages ?? (Math.ceil((p.totalCount ?? 0) / perPage) || 1);
    } else {
      if ((res.data?.length ?? 0) < perPage) break;
    }
    page++;
  } while (page <= totalPages);

  return results;
}

/**
 * gctl apis list - List APIs with pagination and filters
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import {
  truncateId,
  formatTimestamp,
  colorState,
  renderTable,
  renderJson,
  renderYaml,
} from '../../utils/output.js';
import { paginateAll, type PaginatedResponse } from '../../utils/pagination.js';
import type { OutputFormat } from '../../utils/flags.js';
import ora from 'ora';

interface ApiItem {
  id: string;
  name?: string;
  version?: string;
  lifecycleState?: string;
  visibility?: string;
  updatedAt?: string;
}

export function registerApisList(apis: Command): void {
  apis
    .command('list')
    .description('List APIs')
    .option('-p, --page <n>', 'Page number', '1')
    .option('--per-page <n>', 'Results per page', '25')
    .option('--all', 'Auto-paginate all results')
    .option('--filter <query>', 'Filter by name substring')
    .option('--lifecycle <state>', 'Filter by lifecycle: CREATED|PUBLISHED|UNPUBLISHED|DEPRECATED|ARCHIVED')
    .option('--label <label>', 'Filter by label (repeatable)', (v: string, prev: string[]) => [...(prev || []), v])
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (opts: {
      page: string;
      perPage: string;
      all?: boolean;
      filter?: string;
      lifecycle?: string;
      label?: string[];
      output?: string;
      env?: string;
      org?: string;
      envId?: string;
      token?: string;
      debug?: boolean;
      noColor?: boolean;
      quiet?: boolean;
    }) => {
      const resolved = resolveContext(opts);
      const client = createClient(resolved, opts);
      const envId = resolved.envId;
      const perPage = parseInt(opts.perPage, 10) || 25;
      const noColor = opts.noColor ?? false;

      const fetchPage = async (page: number, limit: number) => {
        const params: Record<string, unknown> = { page, perPage: limit };
        if (opts.filter) params.name = opts.filter;
        if (opts.lifecycle) params.lifecycleState = opts.lifecycle;
        if (opts.label?.length) params.labels = opts.label?.join(',');

        const path = `/environments/${envId}/apis`;
        const res = await client.get(path, { params });

        const data = res.data?.data ?? res.data ?? [];
        const pagination = res.data?.pagination ?? { page, perPage: limit, totalCount: Array.isArray(data) ? data.length : 0 };
        return {
          data: Array.isArray(data) ? data : [],
          pagination: {
            ...pagination,
            totalPages: pagination.totalPages ?? (Math.ceil((pagination.totalCount ?? 0) / limit) || 1),
          },
        } as PaginatedResponse<ApiItem>;
      };

      try {
        let apisList: ApiItem[];
        if (opts.all) {
          const spinner = ora({ stream: process.stderr }).start('Fetching all APIs...');
          apisList = await paginateAll((p, pp) => fetchPage(p, pp), perPage);
          spinner.stop();
        } else {
          const page = parseInt(opts.page, 10) || 1;
          const result = await fetchPage(page, perPage);
          apisList = result.data;
        }

        const format = (opts.output || 'table') as OutputFormat;
        if (opts.quiet) return;

        if (format === 'json') {
          renderJson(apisList);
          return;
        }
        if (format === 'yaml') {
          renderYaml(apisList);
          return;
        }

        const rows = apisList.map((a: ApiItem) => [
          truncateId(a.id),
          a.name ?? '-',
          a.version ?? '-',
          colorState(a.lifecycleState, noColor),
          a.visibility ?? '-',
          formatTimestamp(a.updatedAt, noColor),
        ]);
        renderTable(
          ['ID', 'NAME', 'VERSION', 'STATE', 'VISIBILITY', 'UPDATED_AT'],
          rows
        );
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

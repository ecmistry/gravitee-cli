/**
 * gctl subscriptions list <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, formatTimestamp, colorState, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import { paginateAll, type PaginatedResponse } from '../../utils/pagination.js';
import type { OutputFormat } from '../../utils/flags.js';
import ora from 'ora';

interface SubItem {
  id: string;
  application?: { name?: string };
  plan?: { name?: string };
  status?: string;
  createdAt?: string;
}

export function registerSubscriptionsList(subs: Command): void {
  subs
    .command('list <apiId>')
    .description('List API subscriptions')
    .option('--plan <planId>', 'Filter by plan ID')
    .option('--status <status>', 'Filter: PENDING|ACCEPTED|REJECTED|CLOSED')
    .option('--all', 'Auto-paginate all results')
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (apiId: string, opts: {
      plan?: string;
      status?: string;
      all?: boolean;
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

      const params: Record<string, unknown> = {};
      if (opts.plan) params.planIds = [opts.plan];
      if (opts.status) params.statuses = [opts.status];

      const fetchPage = async (page: number, perPage: number) => {
        const res = await client.get(`/environments/${envId}/apis/${apiId}/subscriptions`, {
          params: { ...params, page, perPage },
        });
        const data = res.data?.data ?? res.data ?? [];
        const pagination = res.data?.pagination ?? {};
        return {
          data: Array.isArray(data) ? data : [],
          pagination: {
            page,
            perPage,
            totalCount: pagination.totalCount ?? data.length,
            totalPages: pagination.totalPages ?? 1,
          },
        } as PaginatedResponse<SubItem>;
      };

      try {
        let list: SubItem[];
        if (opts.all) {
          const spinner = ora({ stream: process.stderr }).start('Fetching subscriptions...');
          list = await paginateAll((p, pp) => fetchPage(p, pp));
          spinner.stop();
        } else {
          const res = await fetchPage(1, 25);
          list = res.data;
        }

        if (opts.quiet) return;

        const format = (opts.output || 'table') as OutputFormat;
        if (format === 'json') {
          renderJson(list);
          return;
        }
        if (format === 'yaml') {
          renderYaml(list);
          return;
        }

        const rows = list.map((s: SubItem) => [
          truncateId(s.id),
          s.application?.name ?? (s as unknown as { applicationId?: string }).applicationId ?? '-',
          s.plan?.name ?? (s as unknown as { planId?: string }).planId ?? '-',
          colorState(s.status, opts.noColor ?? false),
          formatTimestamp(s.createdAt, opts.noColor ?? false),
        ]);
        renderTable(['ID', 'APPLICATION', 'PLAN', 'STATUS', 'CREATED_AT'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

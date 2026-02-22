/**
 * gctl plans list <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, colorState, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface PlanItem {
  id: string;
  name?: string;
  security?: { type?: string };
  status?: string;
  order?: number;
}

export function registerPlansList(plans: Command): void {
  plans
    .command('list <apiId>')
    .description('List API plans')
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (apiId: string, opts: {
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

      try {
        const res = await client.get(`/environments/${envId}/apis/${apiId}/plans`, {
          params: { statuses: ['staging', 'published', 'deprecated', 'closed'] },
        });
        const data = res.data?.data ?? res.data ?? [];
        const plansList = Array.isArray(data) ? data : [];

        if (opts.quiet) return;

        const format = (opts.output || 'table') as OutputFormat;
        if (format === 'json') {
          renderJson(plansList);
          return;
        }
        if (format === 'yaml') {
          renderYaml(plansList);
          return;
        }

        const rows = plansList.map((p: PlanItem) => [
          truncateId(p.id),
          p.name ?? '-',
          p.security?.type ?? (p as unknown as { securityType?: string }).securityType ?? '-',
          colorState(p.status, opts.noColor ?? false),
          String(p.order ?? '-'),
        ]);
        renderTable(['ID', 'NAME', 'SECURITY', 'STATUS', 'ORDER'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

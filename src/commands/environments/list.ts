/**
 * gctl envs list - List environments for the organization
 * GET /organizations/{orgId}/environments
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface EnvItem {
  id?: string;
  name?: string;
  description?: string;
  hrids?: string[];
}

export function registerEnvsList(envs: Command): void {
  envs
    .command('list')
    .description('List environments')
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (opts: {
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
      const orgId = resolved.orgId;

      try {
        const res = await client.get(`/organizations/${orgId}/environments`);
        const data = res.data?.data ?? res.data ?? [];
        const list = Array.isArray(data) ? data : [];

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

        const rows = list.map((e: EnvItem) => [
          truncateId(e.id ?? ''),
          e.name ?? '-',
          e.description ?? '-',
          Array.isArray(e.hrids) ? e.hrids.join(', ') : '-',
        ]);
        renderTable(['ID', 'NAME', 'DESCRIPTION', 'HRIDS'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

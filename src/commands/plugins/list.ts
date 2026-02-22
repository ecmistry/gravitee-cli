/**
 * gctl plugins list - List available plugins
 * GET /plugins (or /organizations/{orgId}/plugins)
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface PluginItem {
  id?: string;
  name?: string;
  version?: string;
  type?: string;
}

export function registerPluginsList(plugins: Command): void {
  plugins
    .command('list')
    .description('List plugins')
    .option('--type <type>', 'Filter: policy|resource|connector|reporter')
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (opts: {
      type?: string;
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

      const params = opts.type ? { type: opts.type } : {};

      try {
        let res;
        try {
          res = await client.get('/plugins', { params });
        } catch {
          res = await client.get(`/organizations/${orgId}/plugins`, { params });
        }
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

        const rows = list.map((p: PluginItem) => [
          truncateId(p.id ?? ''),
          p.name ?? '-',
          p.version ?? '-',
          p.type ?? '-',
        ]);
        renderTable(['ID', 'NAME', 'VERSION', 'TYPE'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

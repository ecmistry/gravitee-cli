/**
 * gctl pages list <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface PageItem {
  id?: string;
  name?: string;
  type?: string;
  published?: boolean;
}

export function registerPagesList(pages: Command): void {
  pages
    .command('list <apiId>')
    .description('List API documentation pages')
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
        const res = await client.get(`/environments/${envId}/apis/${apiId}/pages`);
        const data = res.data?.data ?? res.data ?? res.data?.pages ?? [];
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

        const rows = list.map((p: PageItem) => [
          truncateId(p.id ?? ''),
          p.name ?? '-',
          p.type ?? '-',
          p.published ? 'yes' : 'no',
        ]);
        renderTable(['ID', 'NAME', 'TYPE', 'PUBLISHED'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

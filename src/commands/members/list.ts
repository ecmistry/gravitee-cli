/**
 * gctl members list <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { truncateId, renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface MemberItem {
  id?: string;
  displayName?: string;
  role?: string;
  type?: string;
}

export function registerMembersList(members: Command): void {
  members
    .command('list <apiId>')
    .description('List API members')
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
        const res = await client.get(`/environments/${envId}/apis/${apiId}/members`);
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

        const rows = list.map((m: MemberItem) => [
          truncateId(m.id ?? ''),
          m.displayName ?? '-',
          m.role ?? '-',
          m.type ?? '-',
        ]);
        renderTable(['MEMBER_ID', 'DISPLAY_NAME', 'ROLE', 'TYPE'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

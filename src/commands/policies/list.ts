/**
 * gctl policies list <apiId> - List flows/policies on an API
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { renderTable, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

interface FlowItem {
  id?: string;
  name?: string;
  path?: string;
  enabled?: boolean;
  pre?: Array<{ name?: string }>;
  post?: Array<{ name?: string }>;
}

export function registerPoliciesList(policies: Command): void {
  policies
    .command('list <apiId>')
    .description('List flows and policies on an API')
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
        const res = await client.get(`/environments/${envId}/apis/${apiId}`, {
          params: { expands: ['flows', 'plans'] },
        });
        const api = res.data;
        const flows: FlowItem[] = api?.flows ?? api?.plans?.flatMap((p: { flows?: FlowItem[] }) => p.flows ?? []) ?? [];

        if (opts.quiet) return;

        const format = (opts.output || 'table') as OutputFormat;
        if (format === 'json') {
          renderJson(flows);
          return;
        }
        if (format === 'yaml') {
          renderYaml(flows);
          return;
        }

        const rows = flows.map((f: FlowItem, i: number) => {
          const policies = [
            ...(f.pre ?? []).map((p) => p.name ?? ''),
            ...(f.post ?? []).map((p) => p.name ?? ''),
          ].filter(Boolean).join(', ') || '-';
          return [
            String(i + 1),
            f.name ?? f.path ?? '-',
            f.path ?? '-',
            f.enabled !== false ? 'yes' : 'no',
            policies,
          ];
        });
        renderTable(['#', 'NAME', 'PATH', 'ENABLED', 'POLICIES'], rows);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

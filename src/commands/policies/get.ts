/**
 * gctl policies get <apiId> - Get full flow/policy detail for an API
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

export function registerPoliciesGet(policies: Command): void {
  policies
    .command('get <apiId>')
    .description('Get flows and policies detail for an API')
    .option('-o, --output <format>', 'Output format', 'json')
    .action(async (apiId: string, opts: {
      output?: string;
      env?: string;
      org?: string;
      envId?: string;
      token?: string;
      debug?: boolean;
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
        const out = {
          flows: api?.flows ?? [],
          plans: (api?.plans ?? []).map((p: { id?: string; name?: string; flows?: unknown[] }) => ({
            id: p.id,
            name: p.name,
            flows: p.flows,
          })),
        };

        if (opts.quiet) return;

        const format = (opts.output || 'json') as OutputFormat;
        if (format === 'yaml') {
          renderYaml(out);
        } else {
          renderJson(out);
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

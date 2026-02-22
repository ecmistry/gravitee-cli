/**
 * gctl subscriptions get <apiId> <subscriptionId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import { renderKeyValue, renderJson, renderYaml } from '../../utils/output.js';
import type { OutputFormat } from '../../utils/flags.js';

function toKeyValue(obj: unknown): Record<string, unknown> {
  if (obj === null || obj === undefined) return {};
  if (typeof obj !== 'object') return { value: obj };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
      out[k] = JSON.stringify(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function registerSubscriptionsGet(subs: Command): void {
  subs
    .command('get <apiId> <subscriptionId>')
    .description('Get subscription details')
    .option('-o, --output <format>', 'Output format', 'table')
    .action(async (apiId: string, subscriptionId: string, opts: {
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
        const res = await client.get(
          `/environments/${envId}/apis/${apiId}/subscriptions/${subscriptionId}`
        );
        const data = res.data;

        if (opts.quiet) return;

        const format = (opts.output || 'table') as OutputFormat;
        if (format === 'json') {
          renderJson(data);
        } else if (format === 'yaml') {
          renderYaml(data);
        } else {
          renderKeyValue(toKeyValue(data), opts.noColor ?? false);
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

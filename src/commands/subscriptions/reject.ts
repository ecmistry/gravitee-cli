/**
 * gctl subscriptions reject <apiId> <subscriptionId> [--reason <text>]
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerSubscriptionsReject(subs: Command): void {
  subs
    .command('reject <apiId> <subscriptionId>')
    .description('Reject a pending subscription')
    .option('--reason <text>', 'Rejection reason')
    .action(async (apiId: string, subscriptionId: string, opts: {
      reason?: string;
      env?: string;
      org?: string;
      envId?: string;
      token?: string;
      debug?: boolean;
    }) => {
      const resolved = resolveContext(opts);
      const client = createClient(resolved, opts);
      const envId = resolved.envId;

      try {
        const body = opts.reason ? { reason: opts.reason } : {};
        await client.post(
          `/environments/${envId}/apis/${apiId}/subscriptions/${subscriptionId}/_reject`,
          body
        );
        console.log(`Rejected subscription: ${subscriptionId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

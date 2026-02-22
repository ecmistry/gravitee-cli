/**
 * gctl subscriptions accept <apiId> <subscriptionId> [--message <text>]
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerSubscriptionsAccept(subs: Command): void {
  subs
    .command('accept <apiId> <subscriptionId>')
    .description('Accept a pending subscription')
    .option('--message <text>', 'Acceptance message')
    .action(async (apiId: string, subscriptionId: string, opts: {
      message?: string;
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
        const body = opts.message ? { reason: opts.message } : {};
        await client.post(
          `/environments/${envId}/apis/${apiId}/subscriptions/${subscriptionId}/_accept`,
          body
        );
        console.log(`Accepted subscription: ${subscriptionId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

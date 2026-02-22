/**
 * gctl plans publish <apiId> <planId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPlansPublish(plans: Command): void {
  plans
    .command('publish <apiId> <planId>')
    .description('Publish a plan')
    .action(async (apiId: string, planId: string, opts: {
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
        await client.post(`/environments/${envId}/apis/${apiId}/plans/${planId}/_publish`);
        console.log(`Published plan: ${planId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

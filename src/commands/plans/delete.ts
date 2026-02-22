/**
 * gctl plans delete <apiId> <planId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPlansDelete(plans: Command): void {
  plans
    .command('delete <apiId> <planId>')
    .description('Delete a plan')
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
        await client.delete(`/environments/${envId}/apis/${apiId}/plans/${planId}`);
        console.log(`Deleted plan: ${planId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

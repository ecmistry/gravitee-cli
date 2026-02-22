/**
 * gctl plans deprecate <apiId> <planId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPlansDeprecate(plans: Command): void {
  plans
    .command('deprecate <apiId> <planId>')
    .description('Deprecate a plan')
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
        await client.post(`/environments/${envId}/apis/${apiId}/plans/${planId}/_deprecate`);
        console.log(`Deprecated plan: ${planId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

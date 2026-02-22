/**
 * gctl apis stop <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerApisStop(apis: Command): void {
  apis
    .command('stop <apiId>')
    .description('Stop an API')
    .action(async (apiId: string, opts: {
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
        await client.post(`/environments/${envId}/apis/${apiId}/_stop`);
        console.log(`Stopped API: ${apiId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

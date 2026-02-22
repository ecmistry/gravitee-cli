/**
 * gctl apis deploy <apiId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import ora from 'ora';

export function registerApisDeploy(apis: Command): void {
  apis
    .command('deploy <apiId>')
    .description('Deploy an API to gateway instances')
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
        const spinner = ora({ stream: process.stderr }).start('Deploying...');
        await client.post(`/environments/${envId}/apis/${apiId}/deployments`, {});
        spinner.succeed('✓ Deployed');
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

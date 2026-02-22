/**
 * gctl apis start <apiId> - Start API, poll until STARTED
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import ora from 'ora';

export function registerApisStart(apis: Command): void {
  apis
    .command('start <apiId>')
    .description('Start an API')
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
        await client.post(`/environments/${envId}/apis/${apiId}/_start`);
        const spinner = ora({ stream: process.stderr }).start('Starting API...');
        let state: string | undefined;
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 1000));
          const res = await client.get(`/environments/${envId}/apis/${apiId}`);
          state = res.data?.lifecycleState ?? res.data?.state;
          if (state === 'STARTED') {
            spinner.succeed('API started.');
            return;
          }
        }
        spinner.warn(`API may still be starting. Current state: ${state ?? 'unknown'}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

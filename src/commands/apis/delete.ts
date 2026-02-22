/**
 * gctl apis delete <apiId>
 */

import type { Command } from 'commander';
import { confirm } from '@inquirer/prompts';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerApisDelete(apis: Command): void {
  apis
    .command('delete <apiId>')
    .description('Delete an API')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (apiId: string, opts: {
      yes?: boolean;
      env?: string;
      org?: string;
      envId?: string;
      token?: string;
      debug?: boolean;
    }) => {
      const resolved = resolveContext(opts);
      const client = createClient(resolved, opts);
      const envId = resolved.envId;

      if (!opts.yes) {
        const ok = await confirm({
          message: 'Are you sure? This cannot be undone.',
          default: false,
        });
        if (!ok) {
          console.error('Aborted.');
          process.exit(0);
        }
      }

      try {
        await client.delete(`/environments/${envId}/apis/${apiId}`);
        console.log(`Deleted API: ${apiId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

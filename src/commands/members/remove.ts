/**
 * gctl members remove <apiId> --user <userId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerMembersRemove(members: Command): void {
  members
    .command('remove <apiId>')
    .description('Remove a member from an API')
    .requiredOption('--user <userId>', 'User ID (member ID)')
    .action(async (apiId: string, opts: {
      user: string;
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
        await client.delete(
          `/environments/${envId}/apis/${apiId}/members/${opts.user}`
        );
        console.log(`Removed member: ${opts.user}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

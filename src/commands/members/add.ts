/**
 * gctl members add <apiId> --user <userId> --role <OWNER|PRIMARY_OWNER|USER>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerMembersAdd(members: Command): void {
  members
    .command('add <apiId>')
    .description('Add a member to an API')
    .requiredOption('--user <userId>', 'User ID')
    .requiredOption('--role <role>', 'Role: OWNER, PRIMARY_OWNER, or USER')
    .action(async (apiId: string, opts: {
      user: string;
      role: string;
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
        await client.post(`/environments/${envId}/apis/${apiId}/members`, {
          role: opts.role,
          userId: opts.user,
        });
        console.log(`Added ${opts.user} as ${opts.role}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

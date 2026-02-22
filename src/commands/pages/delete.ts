/**
 * gctl pages delete <apiId> <pageId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPagesDelete(pages: Command): void {
  pages
    .command('delete <apiId> <pageId>')
    .description('Delete a documentation page')
    .action(async (apiId: string, pageId: string, opts: {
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
        await client.delete(`/environments/${envId}/apis/${apiId}/pages/${pageId}`);
        console.log(`Deleted page: ${pageId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

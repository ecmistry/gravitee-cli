/**
 * gctl pages publish <apiId> <pageId>
 */

import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPagesPublish(pages: Command): void {
  pages
    .command('publish <apiId> <pageId>')
    .description('Publish a documentation page')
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
        await client.post(
          `/environments/${envId}/apis/${apiId}/pages/${pageId}/_publish`
        );
        console.log(`Published page: ${pageId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

/**
 * gctl apis export <apiId> [--file <path>]
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerApisExport(apis: Command): void {
  apis
    .command('export <apiId>')
    .description('Export API definition to file or stdout')
    .option('--file <path>', 'Write to file (default: stdout)')
    .action(async (apiId: string, opts: {
      file?: string;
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
        const res = await client.get(`/environments/${envId}/apis/${apiId}/_export/definition`);
        const json = JSON.stringify(res.data, null, 2);

        if (opts.file) {
          fs.writeFileSync(path.resolve(opts.file), json, 'utf-8');
          console.error(`Exported to ${opts.file}`);
        } else {
          console.log(json);
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

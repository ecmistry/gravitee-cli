/**
 * gctl pages update <apiId> <pageId> [--file <path>]
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import yaml from 'js-yaml';

export function registerPagesUpdate(pages: Command): void {
  pages
    .command('update <apiId> <pageId>')
    .description('Update a documentation page')
    .option('--file <path>', 'Path to JSON/YAML page definition')
    .action(async (apiId: string, pageId: string, opts: {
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

      if (!opts.file) {
        console.error('--file is required for update');
        process.exit(1);
      }

      const filePath = path.resolve(opts.file);
      if (!fs.existsSync(filePath)) {
        console.error(`File not found: ${filePath}`);
        process.exit(1);
      }

      const raw = fs.readFileSync(filePath, 'utf-8');
      let body: unknown;
      if (filePath.endsWith('.yaml') || filePath.endsWith('.yml')) {
        body = yaml.load(raw);
      } else {
        body = JSON.parse(raw);
      }

      try {
        await client.put(`/environments/${envId}/apis/${apiId}/pages/${pageId}`, body);
        console.log(`Updated page: ${pageId}`);
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

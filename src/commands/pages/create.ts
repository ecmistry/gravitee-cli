/**
 * gctl pages create <apiId> --name <name> --type <MARKDOWN|SWAGGER|ASYNCAPI> [--content <text>|--file <path>]
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';

export function registerPagesCreate(pages: Command): void {
  pages
    .command('create <apiId>')
    .description('Create a documentation page')
    .requiredOption('--name <name>', 'Page name')
    .requiredOption('--type <type>', 'Page type: MARKDOWN, SWAGGER, ASYNCAPI')
    .option('--content <text>', 'Page content')
    .option('--file <path>', 'Read content from file')
    .action(async (apiId: string, opts: {
      name: string;
      type: string;
      content?: string;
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

      let content = opts.content ?? '';
      if (opts.file) {
        const filePath = path.resolve(opts.file);
        if (!fs.existsSync(filePath)) {
          console.error(`File not found: ${filePath}`);
          process.exit(1);
        }
        content = fs.readFileSync(filePath, 'utf-8');
      }

      const body = {
        name: opts.name,
        type: opts.type.toUpperCase(),
        ...(content && { content }),
      };

      try {
        const res = await client.post(`/environments/${envId}/apis/${apiId}/pages`, body);
        const id = res.data?.id;
        if (id) {
          console.log(`Created page: ${id}`);
        } else {
          console.log(JSON.stringify(res.data, null, 2));
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

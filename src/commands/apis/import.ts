/**
 * gctl apis import --file <path>
 * Handles both Gravitee definition and OpenAPI spec. Uses _import/definition or _import/swagger.
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import yaml from 'js-yaml';

function detectFormat(data: unknown): 'definition' | 'swagger' {
  const obj = data as Record<string, unknown>;
  if (obj.openapi || obj.swagger) return 'swagger';
  return 'definition';
}

export function registerApisImport(apis: Command): void {
  apis
    .command('import')
    .description('Import API from definition or OpenAPI file')
    .requiredOption('--file <path>', 'Path to API definition or OpenAPI spec')
    .option('--definition-version <version>', 'Definition version: V2 or V4', 'V4')
    .action(async (opts: {
      file: string;
      definitionVersion?: string;
      env?: string;
      org?: string;
      envId?: string;
      token?: string;
      debug?: boolean;
    }) => {
      const resolved = resolveContext(opts);
      const client = createClient(resolved, opts);
      const envId = resolved.envId;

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

      const format = detectFormat(body);
      const pathSuffix = format === 'swagger' ? '_import/swagger' : '_import/definition';

      try {
        const res = await client.post(`/environments/${envId}/apis/${pathSuffix}`, body);
        const id = res.data?.id ?? res.data?.data?.id;
        if (id) {
          console.log(`Imported API: ${id}`);
        } else {
          console.log(JSON.stringify(res.data, null, 2));
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

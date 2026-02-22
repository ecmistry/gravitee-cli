/**
 * gctl apis create --file <path>
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { confirm } from '@inquirer/prompts';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import yaml from 'js-yaml';

export function registerApisCreate(apis: Command): void {
  apis
    .command('create')
    .description('Create an API from definition file')
    .requiredOption('--file <path>', 'Path to JSON/YAML API definition')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (opts: {
      file: string;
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

      if (!opts.yes) {
        const ok = await confirm({
          message: 'Create this API?',
          default: true,
        });
        if (!ok) {
          console.error('Aborted.');
          process.exit(0);
        }
      }

      try {
        const res = await client.post(`/environments/${envId}/apis`, body);
        const id = res.data?.id ?? res.data?.data?.id;
        if (id) {
          console.log(`Created API: ${id}`);
        } else {
          console.log(JSON.stringify(res.data, null, 2));
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

/**
 * gctl plans create <apiId> --file <path>
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Command } from 'commander';
import { createClient } from '../../client/axios.js';
import { handleApiError } from '../../client/errors.js';
import { resolveContext } from '../../utils/context.js';
import yaml from 'js-yaml';

export function registerPlansCreate(plans: Command): void {
  plans
    .command('create <apiId>')
    .description('Create a plan')
    .requiredOption('--file <path>', 'Path to JSON/YAML plan definition')
    .action(async (apiId: string, opts: {
      file: string;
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

      try {
        const res = await client.post(`/environments/${envId}/apis/${apiId}/plans`, body);
        const id = res.data?.id;
        if (id) {
          console.log(`Created plan: ${id}`);
        } else {
          console.log(JSON.stringify(res.data, null, 2));
        }
      } catch (err) {
        handleApiError(err, resolved.url);
      }
    });
}

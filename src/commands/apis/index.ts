/**
 * gctl apis [subcommand]
 */

import type { Command } from 'commander';
import { registerApisList } from './list.js';
import { registerApisGet } from './get.js';
import { registerApisCreate } from './create.js';
import { registerApisUpdate } from './update.js';
import { registerApisDelete } from './delete.js';
import { registerApisStart } from './start.js';
import { registerApisStop } from './stop.js';
import { registerApisDeploy } from './deploy.js';
import { registerApisExport } from './export.js';
import { registerApisImport } from './import.js';

export function registerApisCommands(program: Command): void {
  const apis = program
    .command('apis')
    .description('Manage APIs')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerApisList(apis);
  registerApisGet(apis);
  registerApisCreate(apis);
  registerApisUpdate(apis);
  registerApisDelete(apis);
  registerApisStart(apis);
  registerApisStop(apis);
  registerApisDeploy(apis);
  registerApisExport(apis);
  registerApisImport(apis);
}

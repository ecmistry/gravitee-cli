/**
 * gctl plans [subcommand]
 */

import type { Command } from 'commander';
import { registerPlansList } from './list.js';
import { registerPlansGet } from './get.js';
import { registerPlansCreate } from './create.js';
import { registerPlansUpdate } from './update.js';
import { registerPlansDelete } from './delete.js';
import { registerPlansPublish } from './publish.js';
import { registerPlansDeprecate } from './deprecate.js';

export function registerPlansCommands(program: Command): void {
  const plans = program
    .command('plans')
    .description('Manage API plans')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerPlansList(plans);
  registerPlansGet(plans);
  registerPlansCreate(plans);
  registerPlansUpdate(plans);
  registerPlansDelete(plans);
  registerPlansPublish(plans);
  registerPlansDeprecate(plans);
}

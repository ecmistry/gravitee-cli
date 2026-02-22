/**
 * gctl pages [subcommand] - Documentation pages
 */

import type { Command } from 'commander';
import { registerPagesList } from './list.js';
import { registerPagesCreate } from './create.js';
import { registerPagesUpdate } from './update.js';
import { registerPagesDelete } from './delete.js';
import { registerPagesPublish } from './publish.js';

export function registerPagesCommands(program: Command): void {
  const pages = program
    .command('pages')
    .description('Manage API documentation pages')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerPagesList(pages);
  registerPagesCreate(pages);
  registerPagesUpdate(pages);
  registerPagesDelete(pages);
  registerPagesPublish(pages);
}

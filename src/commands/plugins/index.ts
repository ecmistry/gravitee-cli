/**
 * gctl plugins [subcommand]
 */

import type { Command } from 'commander';
import { registerPluginsList } from './list.js';

export function registerPluginsCommands(program: Command): void {
  const plugins = program
    .command('plugins')
    .description('Manage plugins')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerPluginsList(plugins);
}

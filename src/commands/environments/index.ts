/**
 * gctl envs [subcommand]
 */

import type { Command } from 'commander';
import { registerEnvsList } from './list.js';

export function registerEnvironmentsCommands(program: Command): void {
  const envs = program
    .command('envs')
    .description('Manage environments')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerEnvsList(envs);
}

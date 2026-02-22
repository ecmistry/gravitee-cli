/**
 * gctl policies [subcommand] - Flows and policies on an API
 */

import type { Command } from 'commander';
import { registerPoliciesList } from './list.js';
import { registerPoliciesGet } from './get.js';

export function registerPoliciesCommands(program: Command): void {
  const policies = program
    .command('policies')
    .description('View flows and policies on an API')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerPoliciesList(policies);
  registerPoliciesGet(policies);
}

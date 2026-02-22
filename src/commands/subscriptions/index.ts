/**
 * gctl subscriptions [subcommand]
 */

import type { Command } from 'commander';
import { registerSubscriptionsList } from './list.js';
import { registerSubscriptionsGet } from './get.js';
import { registerSubscriptionsAccept } from './accept.js';
import { registerSubscriptionsReject } from './reject.js';

export function registerSubscriptionsCommands(program: Command): void {
  const subs = program
    .command('subscriptions')
    .description('Manage API subscriptions')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerSubscriptionsList(subs);
  registerSubscriptionsGet(subs);
  registerSubscriptionsAccept(subs);
  registerSubscriptionsReject(subs);
}

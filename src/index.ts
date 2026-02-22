/**
 * gravitee-cli (gctl) - CLI for Gravitee APIM Management API v2
 */

import { Command } from 'commander';
import { registerConfigCommands } from './commands/config.js';
import { registerApisCommands } from './commands/apis/index.js';
import { registerPlansCommands } from './commands/plans/index.js';
import { registerSubscriptionsCommands } from './commands/subscriptions/index.js';
import { registerMembersCommands } from './commands/members/index.js';
import { registerPagesCommands } from './commands/pages/index.js';
import { registerPoliciesCommands } from './commands/policies/index.js';
import { registerEnvironmentsCommands } from './commands/environments/index.js';
import { registerPluginsCommands } from './commands/plugins/index.js';

const program = new Command();

program
  .name('gctl')
  .description('Gravitee APIM Management API v2 CLI')
  .version('1.0.0')
  .option('-o, --output <format>', 'Output format: table, json, yaml')
  .option('--env <context>', 'Override active context')
  .option('--org <orgId>', 'Organization ID')
  .option('--env-id <envId>', 'Environment ID')
  .option('--no-color', 'Disable colour output')
  .option('--debug', 'Print raw HTTP request/response')
  .option('-q, --quiet', 'Suppress output except errors');

registerConfigCommands(program);
registerApisCommands(program);
registerPlansCommands(program);
registerSubscriptionsCommands(program);
registerMembersCommands(program);
registerPagesCommands(program);
registerPoliciesCommands(program);
registerEnvironmentsCommands(program);
registerPluginsCommands(program);

program.parse();

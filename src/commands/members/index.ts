/**
 * gctl members [subcommand]
 */

import type { Command } from 'commander';
import { registerMembersList } from './list.js';
import { registerMembersAdd } from './add.js';
import { registerMembersRemove } from './remove.js';

export function registerMembersCommands(program: Command): void {
  const members = program
    .command('members')
    .description('Manage API members')
    .option('-o, --output <format>', 'Output format')
    .option('--env <context>', 'Override context')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .option('--no-color', 'Disable colour')
    .option('--debug', 'Debug mode')
    .option('-q, --quiet', 'Quiet mode')
    .option('--token <token>', 'Override auth token');

  registerMembersList(members);
  registerMembersAdd(members);
  registerMembersRemove(members);
}

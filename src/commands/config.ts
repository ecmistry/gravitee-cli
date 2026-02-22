/**
 * gctl config set-context, use-context, current-context, get-contexts, view
 */

import { Command } from 'commander';
import chalk from 'chalk';
import yaml from 'js-yaml';
import {
  loadConfig,
  saveConfig,
  setContext,
  setCurrentContext,
  getConfigPath,
} from '../config/store.js';
import { renderTable } from '../utils/output.js';

export function registerConfigCommands(program: Command): void {
  const config = program.command('config').description('Manage Gravitee CLI configuration');

  config
    .command('set-context <name>')
    .description('Create or update a context')
    .option('--url <url>', 'Management API base URL')
    .option('--token <token>', 'Bearer token for authentication')
    .option('--username <username>', 'Basic auth username')
    .option('--password <password>', 'Basic auth password')
    .option('--org <orgId>', 'Organization ID')
    .option('--env-id <envId>', 'Environment ID')
    .action((name: string, opts: {
      url?: string;
      token?: string;
      username?: string;
      password?: string;
      org?: string;
      envId?: string;
    }) => {
      const ctx: Record<string, string> = {};
      if (opts.url) ctx.url = opts.url;
      if (opts.token) ctx.token = opts.token;
      if (opts.username) ctx.username = opts.username;
      if (opts.password) ctx.password = opts.password;
      if (opts.org) ctx.orgId = opts.org;
      if (opts.envId) ctx.envId = opts.envId;
      if (Object.keys(ctx).length === 0) {
        console.error('At least one option (--url, --token, etc.) is required.');
        process.exit(1);
      }
      setContext(name, ctx);
      const cfg = loadConfig();
      if (cfg && !cfg.currentContext) {
        cfg.currentContext = name;
        saveConfig(cfg);
      }
      console.log(`Context "${name}" saved.`);
    });

  config
    .command('use-context <name>')
    .description('Switch active context')
    .action((name: string) => {
      try {
        setCurrentContext(name);
        console.log(`Switched to context "${name}".`);
      } catch (e) {
        console.error((e as Error).message);
        process.exit(1);
      }
    });

  config
    .command('current-context')
    .description('Print active context name')
    .action(() => {
      const cfg = loadConfig();
      if (!cfg?.currentContext) {
        console.error('No context set. Run gctl config set-context first.');
        process.exit(1);
      }
      console.log(cfg.currentContext);
    });

  config
    .command('get-contexts')
    .description('List all contexts')
    .action(() => {
      const cfg = loadConfig();
      if (!cfg?.contexts || Object.keys(cfg.contexts).length === 0) {
        console.log('No contexts configured.');
        return;
      }
      const rows = Object.entries(cfg.contexts).map(([name, ctx]) => [
        name === cfg.currentContext ? chalk.green('* ' + name) : '  ' + name,
        ctx.url || '-',
        ctx.orgId || 'DEFAULT',
        ctx.envId || 'DEFAULT',
      ]);
      renderTable(['CONTEXT', 'URL', 'ORG', 'ENV'], rows);
    });

  config
    .command('view')
    .description('Print full config as YAML (passwords/tokens masked)')
    .action(() => {
      const cfg = loadConfig();
      if (!cfg) {
        console.error('No config file found at', getConfigPath());
        process.exit(1);
      }
      const masked = {
        currentContext: cfg.currentContext,
        contexts: Object.fromEntries(
          Object.entries(cfg.contexts).map(([k, v]) => [
            k,
            {
              ...v,
              password: v.password ? '***' : undefined,
              token: v.token ? '***' : undefined,
            },
          ])
        ),
      };
      console.log(yaml.dump(masked, { indent: 2 }));
    });
}

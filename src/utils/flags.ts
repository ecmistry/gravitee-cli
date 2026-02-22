/**
 * Shared option definitions for all commands.
 * --output, --env, --org, --env-id, --no-color, --debug, --quiet
 */

export const outputOption = [
  '-o, --output <format>',
  'Output format: table (default), json, yaml',
] as const;

export const envOption = [
  '--env <context>',
  'Override active context for this invocation',
] as const;

export const orgOption = [
  '--org <orgId>',
  'Organization ID (default: from context)',
] as const;

export const envIdOption = [
  '--env-id <envId>',
  'Environment ID (default: from context)',
] as const;

export const noColorOption = [
  '--no-color',
  'Disable colour output',
] as const;

export const debugOption = [
  '--debug',
  'Print the raw HTTP request/response',
] as const;

export const quietOption = [
  '-q, --quiet',
  'Suppress all output except errors',
] as const;

export type OutputFormat = 'table' | 'json' | 'yaml';

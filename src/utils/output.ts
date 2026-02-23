/**
 * Output system: table, json, yaml.
 * State colours: STARTED/PUBLISHED = green, STOPPED/DEPRECATED = yellow, ARCHIVED/DELETED = red.
 * IDs truncated to 8 chars. Timestamps via date-fns formatDistanceToNow.
 */

import chalk from 'chalk';
import Table from 'cli-table3';
import yaml from 'js-yaml';
import { formatDistanceToNow, parseISO } from 'date-fns';
import type { OutputFormat } from './flags.js';

export function truncateId(id: string, len = 8): string {
  if (!id || typeof id !== 'string') return '-';
  return id.length <= len ? id : id.slice(0, len);
}

export function formatTimestamp(ts: string | undefined, noColor = false): string {
  if (!ts) return '-';
  try {
    const date = parseISO(ts);
    const str = formatDistanceToNow(date, { addSuffix: true });
    return noColor ? str : chalk.gray(str);
  } catch {
    return ts;
  }
}

export function colorState(state: string | undefined, noColor = false): string {
  if (!state || noColor) return state || '-';
  const upper = String(state).toUpperCase();
  if (['STARTED', 'PUBLISHED', 'ACCEPTED'].includes(upper)) return chalk.green(upper);
  if (['STOPPED', 'DEPRECATED', 'UNPUBLISHED', 'PENDING'].includes(upper)) return chalk.yellow(upper);
  if (['ARCHIVED', 'DELETED', 'REJECTED', 'CLOSED'].includes(upper)) return chalk.red(upper);
  return upper;
}

export function renderTable(
  head: string[],
  rows: string[][],
  options?: { colWidths?: number[] }
): void {
  const numCols = head.length;
  const colWidths = options?.colWidths ?? Array(numCols).fill(Math.floor(80 / numCols));
  const table = new Table({
    head: head.map((h) => chalk.bold(h)),
    colWidths,
    style: { head: [], border: [] },
  });
  rows.forEach((r) => table.push(r));
  console.log(table.toString());
}

export function renderKeyValue(data: Record<string, unknown>, noColor = false): void {
  const table = new Table({
    colWidths: [20, 60],
    style: { head: [], border: [] },
  });
  for (const [k, v] of Object.entries(data)) {
    let val = v === null || v === undefined ? '-' : String(v);
    if (typeof v === 'object' && v !== null) val = JSON.stringify(v);
    table.push([chalk.bold(k), noColor ? val : val]);
  }
  console.log(table.toString());
}

export function renderJson(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

export function renderYaml(data: unknown): void {
  console.log(yaml.dump(data, { indent: 2, lineWidth: -1 }));
}

export function writeOutput(
  data: unknown,
  format: OutputFormat,
  tableHead?: string[],
  tableRows?: string[][],
  keyValue?: Record<string, unknown>,
  noColor = false
): void {
  switch (format) {
    case 'json':
      renderJson(data);
      break;
    case 'yaml':
      renderYaml(data);
      break;
    case 'table':
    default:
      if (tableHead && tableRows) {
        renderTable(tableHead, tableRows);
      } else if (keyValue) {
        renderKeyValue(keyValue, noColor);
      } else {
        renderJson(data);
      }
      break;
  }
}

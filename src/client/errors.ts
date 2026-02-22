/**
 * ApiError class and error handler for HTTP responses.
 */

import type { AxiosError } from 'axios';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleApiError(err: unknown, baseUrl?: string): never {
  if (err && typeof err === 'object' && 'isAxiosError' in err) {
    const axiosErr = err as AxiosError<{ message?: string; errors?: Array<{ message?: string }> }>;
    const status = axiosErr.response?.status;
    const body = axiosErr.response?.data;
    const url = axiosErr.config?.url || baseUrl;

    switch (status) {
      case 401:
        console.error('Authentication failed. Run `gctl config set-context` to update credentials.');
        process.exit(1);
      case 403:
        console.error(
          'Permission denied. Your account may not have the required role for this operation.'
        );
        process.exit(1);
      case 404:
        console.error(`Not found: ${formatResourceFromPath(axiosErr.config?.url)}`);
        process.exit(1);
      case 400:
      case 422:
        if (body && typeof body === 'object') {
          const errors = (body as { errors?: Array<{ message?: string }> }).errors;
          if (Array.isArray(errors) && errors.length > 0) {
            errors.forEach((e) => console.error(`  ${e.message || JSON.stringify(e)}`));
          } else {
            const msg = (body as { message?: string }).message;
            if (msg) console.error(msg);
            else console.error(JSON.stringify(body, null, 2));
          }
        }
        process.exit(1);
      default:
        if (axiosErr.code === 'ECONNREFUSED' || axiosErr.code === 'ENOTFOUND') {
          console.error(
            `Could not connect to ${url || baseUrl || 'API'}. Check your \`gctl config current-context\`.`
          );
        } else if (status && status >= 500) {
          console.error(`Server error (${status}):`, body ?? axiosErr.message);
        } else {
          console.error(axiosErr.message || 'Request failed', body ? `\n${JSON.stringify(body, null, 2)}` : '');
        }
        process.exit(1);
    }
  }
  throw err;
}

function formatResourceFromPath(path?: string): string {
  if (!path) return 'resource';
  const parts = path.split('/').filter(Boolean);
  const last = parts[parts.length - 1];
  const secondLast = parts[parts.length - 2];
  if (secondLast === 'apis' && last && last !== 'apis') return `API ${last}`;
  if (secondLast === 'plans' && last && last !== 'plans') return `Plan ${last}`;
  if (last) return last;
  return 'resource';
}

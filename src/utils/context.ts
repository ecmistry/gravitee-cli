/**
 * Resolve active context from config, --env flag, and env vars.
 */

import { loadConfig, getContext } from '../config/store.js';
import type { GraviteeContext } from '../config/types.js';

export interface ResolvedContext extends GraviteeContext {
  envId: string;
  orgId: string;
}

export function resolveContext(opts?: {
  env?: string;
  org?: string;
  envId?: string;
  token?: string;
}): ResolvedContext {
  const contextName = opts?.env ?? process.env.GRAVITEE_ENV;
  const config = loadConfig();

  let ctx: GraviteeContext | null;
  if (contextName && config?.contexts?.[contextName]) {
    ctx = getContext(contextName);
  } else {
    ctx = config?.currentContext ? getContext(config.currentContext) : null;
  }

  if (!ctx?.url) {
    const url = process.env.GRAVITEE_URL;
    if (!url) {
      console.error('No context configured. Run gctl config set-context first.');
      process.exit(1);
    }
    ctx = { url, ...ctx };
  }

  const envId = opts?.envId ?? process.env.GRAVITEE_ENV_ID ?? ctx.envId ?? 'DEFAULT';
  const orgId = opts?.org ?? process.env.GRAVITEE_ORG ?? ctx.orgId ?? 'DEFAULT';

  return { ...ctx, envId, orgId };
}

/**
 * Configuration types for Gravitee CLI.
 * Config is stored at ~/.gravitee/config.json
 */

export interface GraviteeContext {
  url: string;
  username?: string;
  password?: string;
  token?: string;
  orgId?: string;
  envId?: string;
}

export interface GraviteeConfig {
  currentContext: string;
  contexts: Record<string, GraviteeContext>;
}

/**
 * Unit tests for HTTP client factory
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createClient } from '../../src/client/axios.js';
import type { GraviteeContext } from '../../src/config/types.js';

describe('createClient', () => {
  const origToken = process.env.GRAVITEE_TOKEN;

  beforeEach(() => {
    delete process.env.GRAVITEE_TOKEN;
  });

  afterEach(() => {
    if (origToken) process.env.GRAVITEE_TOKEN = origToken;
  });

  it('creates client with Bearer token from context', () => {
    const ctx: GraviteeContext = {
      url: 'https://apim.example.com',
      token: 'Bearer abc123',
    };
    const client = createClient(ctx);
    expect(client.defaults.headers?.Authorization).toBe('Bearer abc123');
    expect(client.defaults.baseURL).toContain('/management/v2');
  });

  it('adds Bearer prefix when token has no prefix', () => {
    const ctx: GraviteeContext = {
      url: 'https://apim.example.com',
      token: 'raw-token',
    };
    const client = createClient(ctx);
    expect(client.defaults.headers?.Authorization).toBe('Bearer raw-token');
  });

  it('uses Basic auth when username/password and no token', () => {
    const ctx: GraviteeContext = {
      url: 'https://apim.example.com',
      username: 'admin',
      password: 'secret',
    };
    const client = createClient(ctx);
    const auth = client.defaults.headers?.Authorization as string;
    expect(auth).toMatch(/^Basic /);
    expect(Buffer.from(auth.replace('Basic ', ''), 'base64').toString()).toBe('admin:secret');
  });

  it('overrides token from opts', () => {
    const ctx: GraviteeContext = { url: 'https://a.com', token: 'old' };
    const client = createClient(ctx, { token: 'Bearer new' });
    expect(client.defaults.headers?.Authorization).toBe('Bearer new');
  });

  it('uses GRAVITEE_TOKEN over context token', () => {
    process.env.GRAVITEE_TOKEN = 'env-token';
    const ctx: GraviteeContext = { url: 'https://a.com', token: 'ctx-token' };
    const client = createClient(ctx);
    expect(client.defaults.headers?.Authorization).toBe('Bearer env-token');
  });

  it('uses GRAVITEE_URL when provided', () => {
    process.env.GRAVITEE_URL = 'https://override.com';
    const ctx: GraviteeContext = { url: 'https://original.com' };
    const client = createClient(ctx);
    expect(client.defaults.baseURL).toContain('override.com');
  });
});

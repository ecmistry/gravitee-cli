/**
 * Unit tests for error handler
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handleApiError } from '../../src/client/errors.js';
import { ApiError } from '../../src/client/errors.js';

describe('ApiError', () => {
  it('creates error with message and status', () => {
    const err = new ApiError('Not found', 404, { detail: 'x' });
    expect(err.message).toBe('Not found');
    expect(err.status).toBe(404);
    expect(err.body).toEqual({ detail: 'x' });
    expect(err.name).toBe('ApiError');
  });
});

describe('handleApiError', () => {
  const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
    throw new Error('EXIT');
  }) as () => never);
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => {
    consoleSpy.mockClear();
  });

  afterEach(() => {
    consoleSpy.mockClear();
  });

  it('handles 401 and exits', () => {
    const err = {
      isAxiosError: true,
      response: { status: 401, data: {} },
      config: { url: '/apis' },
    };
    expect(() => handleApiError(err)).toThrow('EXIT');
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('Authentication failed')
    );
  });

  it('handles 403 and exits', () => {
    const err = {
      isAxiosError: true,
      response: { status: 403 },
    };
    expect(() => handleApiError(err)).toThrow('EXIT');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Permission denied'));
  });

  it('handles 404 and exits', () => {
    const err = {
      isAxiosError: true,
      response: { status: 404 },
      config: { url: '/environments/e/apis/abc123' },
    };
    expect(() => handleApiError(err)).toThrow('EXIT');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Not found'));
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('API abc123'));
  });

  it('handles 422 with errors array', () => {
    const err = {
      isAxiosError: true,
      response: {
        status: 422,
        data: { errors: [{ message: 'Name is required' }] },
      },
    };
    expect(() => handleApiError(err)).toThrow('EXIT');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Name is required'));
  });

  it('rethrows non-axios errors', () => {
    const err = new Error('plain error');
    expect(() => handleApiError(err)).toThrow('plain error');
  });
});

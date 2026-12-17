/**
 * AbortController / Cancellation Error Handling Tests
 *
 * Validates that isAbortError correctly identifies AbortError and CancelledError.
 */

import { isAbortError } from './helpers';

describe('isAbortError', () => {
  test('returns true for AbortError', () => {
    const error = new Error('The user aborted a request.');
    error.name = 'AbortError';
    expect(isAbortError(error)).toBe(true);
  });

  test('returns true for CancelledError', () => {
    const error = new Error('Request cancelled');
    error.name = 'CancelledError';
    expect(isAbortError(error)).toBe(true);
  });

  test('returns false for regular Error', () => {
    const error = new Error('Network error');
    expect(isAbortError(error)).toBe(false);
  });

  test('returns false for null/undefined', () => {
    expect(isAbortError(null)).toBe(false);
    expect(isAbortError(undefined)).toBe(false);
  });
});

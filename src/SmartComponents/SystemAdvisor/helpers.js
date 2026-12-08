/**
 * Checks whether an error is caused by request abortion or cancellation.
 * Matches standard DOMException 'AbortError' and axios/library 'CancelledError'.
 *
 * @param {Error|{ name?: string }} [error] - Error object to check
 * @returns {boolean} True if error name indicates abortion or cancellation
 */
export const isAbortError = (error) =>
  error?.name === 'AbortError' || error?.name === 'CancelledError';

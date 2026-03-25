/**
 * Utility functions for URL manipulation and validation.
 */

/**
 * Validates whether a given URL is a safe external URL.
 * Safe URLs must start with http:// or https:// (case-insensitive)
 * after trimming leading and trailing whitespace.
 *
 * @param url The URL string to validate
 * @returns boolean True if the URL is safe, false otherwise
 */
export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }

  const trimmedUrl = url.trim().toLowerCase();

  return trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://');
}

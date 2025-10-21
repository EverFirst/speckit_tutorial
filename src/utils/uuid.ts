/**
 * UUID generation utility for Personal Expense Tracker
 * Provides UUID v4 generation for unique expense identifiers
 */

/**
 * Generates a UUID v4 string
 * Uses crypto.randomUUID() if available (modern browsers/Node.js 14.17+)
 * Falls back to manual implementation for compatibility
 *
 * @returns A UUID v4 string in standard format (xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx)
 */
export function generateUUID(): string {
  // Use built-in crypto.randomUUID if available (preferred method)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback implementation for older environments
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Validates if a string is a valid UUID v4 format
 *
 * @param uuid - String to validate
 * @returns True if valid UUID v4 format, false otherwise
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Generates a short UUID for display purposes (first 8 characters)
 * Useful for UI where full UUID is too long
 *
 * @returns Short UUID string (8 characters)
 */
export function generateShortUUID(): string {
  return generateUUID().substring(0, 8);
}
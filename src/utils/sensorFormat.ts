/**
 * Utility functions for formatting sensor values, units, and timestamps.
 */

/**
 * Formats a sensor value with its unit.
 * Displays '--' only if value is null, undefined, or NaN.
 * Respects 0 as a valid sensor reading.
 */
export function formatValue(
  value: number | string | boolean | null | undefined,
  unit?: string,
  options?: { maxDecimals?: number; useLocale?: boolean }
): string {
  if (value === null || value === undefined) {
    return '--';
  }

  if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  }

  if (typeof value === 'number') {
    if (Number.isNaN(value)) {
      return '--';
    }

    const maxDec = options?.maxDecimals !== undefined ? options.maxDecimals : 2;
    let displayStr: string;

    if (options?.useLocale !== false && Math.abs(value) >= 1000) {
      displayStr = value.toLocaleString(undefined, {
        maximumFractionDigits: maxDec,
        minimumFractionDigits: 0,
      });
    } else if (options?.maxDecimals !== undefined && !Number.isInteger(value)) {
      displayStr = parseFloat(value.toFixed(options.maxDecimals)).toString();
    } else {
      displayStr = value.toString();
    }

    return unit ? `${displayStr} ${unit}` : displayStr;
  }

  const strVal = String(value).trim();
  if (strVal === '') return '--';
  return unit ? `${strVal} ${unit}` : strVal;
}

/**
 * Formats a Date object into a readable time string (e.g., 10:45:32 AM).
 */
export function formatTime(date: Date | null): string {
  if (!date) return '--';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

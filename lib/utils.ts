import { format, isToday, isYesterday } from 'date-fns';

/**
 * Safely format a date string. Returns fallback if the date is invalid.
 * If timezone is provided, formats in that timezone instead of device local.
 */
export function safeFormat(dateStr: string | undefined | null, formatStr: string, fallback = '', timezone?: string): string {
  if (!dateStr) return fallback;
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return fallback;

    // If timezone is provided, use Intl.DateTimeFormat for timezone-aware formatting
    if (timezone) {
      return formatInTimezone(date, formatStr, timezone);
    }

    return format(date, formatStr);
  } catch {
    return fallback;
  }
}

/**
 * Format a date in a specific timezone using Intl.DateTimeFormat
 * Supports common date-fns format strings used in the app
 */
function formatInTimezone(date: Date, formatStr: string, timezone: string): string {
  try {
    // Map common format strings to Intl options
    switch (formatStr) {
      case 'h:mm a':
        return date.toLocaleTimeString('en-US', {
          timeZone: timezone,
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      case 'MMM d':
        return date.toLocaleDateString('en-US', {
          timeZone: timezone,
          month: 'short',
          day: 'numeric',
        });
      case 'MMM d, yyyy':
        return date.toLocaleDateString('en-US', {
          timeZone: timezone,
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      case 'MMM d, yyyy h:mm a':
        return date.toLocaleString('en-US', {
          timeZone: timezone,
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      default:
        // Fallback: use date-fns format without timezone (device local)
        return format(date, formatStr);
    }
  } catch {
    return format(date, formatStr);
  }
}

/**
 * Format a date as relative time (Today, Yesterday, or date)
 */
export function formatRelativeTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  } catch {
    return '';
  }
}

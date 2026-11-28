import type { DateFormatOption } from '../types/resume';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Formats a date string such as "2023-03", "2023-03-15", "Mar 2023", or "2023"
 * according to the user's selected DateFormatOption.
 */
export function formatResumeDate(raw: string, format: DateFormatOption): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Match YYYY-MM or YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(trimmed);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIdx = Math.max(0, Math.min(11, parseInt(isoMatch[2], 10) - 1));
    switch (format) {
      case 'MM/YYYY':
        return `${String(monthIdx + 1).padStart(2, '0')}/${year}`;
      case 'MMMM YYYY':
        return `${MONTHS_FULL[monthIdx]} ${year}`;
      case 'YYYY':
        return year;
      case 'MMM YYYY':
      default:
        return `${MONTHS_SHORT[monthIdx]} ${year}`;
    }
  }

  // Match year-only "2023"
  if (/^\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  // Fallback: return as entered
  return trimmed;
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  format: DateFormatOption
): string {
  const start = formatResumeDate(startDate, format);
  const end = isCurrent ? 'Present' : formatResumeDate(endDate, format);
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

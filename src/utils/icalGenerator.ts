interface ICalEvent {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  start_time: string;
  end_time?: string | null;
  type: string;
}

/**
 * Format a date for iCal (YYYYMMDDTHHMMSSZ)
 */
export function formatDateForICal(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Generate a unique ID for an iCal event
 */
function generateEventId(event: ICalEvent): string {
  return `${event.id}@squad.app`;
}

/**
 * Escape special characters in iCal text fields
 */
function escapeICalText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Get category/color for event type
 */
function getCategoryForType(type: string): string {
  switch (type) {
    case 'game':
      return 'GAME';
    case 'practice':
      return 'PRACTICE';
    default:
      return 'EVENT';
  }
}

/**
 * Generate iCal content for a list of events
 */
export function generateICalContent(
  events: ICalEvent[],
  teamName: string
): string {
  const now = new Date();
  const timestamp = formatDateForICal(now);

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Squad//Team Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICalText(teamName)} - Squad`,
    'X-WR-CALDESC:Team events from Squad',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H', // Refresh every hour
    `X-PUBLISHED-TTL:PT1H`,
  ];

  events.forEach((event) => {
    const startDate = new Date(event.start_time);
    const endDate = event.end_time ? new Date(event.end_time) : new Date(startDate.getTime() + 60 * 60 * 1000); // Default 1 hour

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${generateEventId(event)}`);
    lines.push(`DTSTAMP:${timestamp}`);
    lines.push(`DTSTART:${formatDateForICal(startDate)}`);
    lines.push(`DTEND:${formatDateForICal(endDate)}`);
    lines.push(`SUMMARY:${escapeICalText(event.title)}`);

    if (event.description) {
      lines.push(`DESCRIPTION:${escapeICalText(event.description)}`);
    }

    if (event.location) {
      lines.push(`LOCATION:${escapeICalText(event.location)}`);
    }

    // Add category based on event type
    lines.push(`CATEGORIES:${getCategoryForType(event.type)}`);

    // Add status
    lines.push('STATUS:CONFIRMED');

    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}

/**
 * Download iCal file
 */
export function downloadICalFile(events: ICalEvent[], teamName: string): void {
  const content = generateICalContent(events, teamName);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${teamName.toLowerCase().replace(/\s+/g, '-')}-schedule.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate a webcal:// URL for subscribing
 * Note: This requires the calendar to be hosted. For now, we'll use download.
 * In production, this would point to a Supabase Edge Function.
 */
export function getCalendarSubscriptionUrl(teamId: string): string {
  // In production, this would be a hosted endpoint like:
  // return `webcal://${window.location.host}/api/calendar/${teamId}.ics`;
  // For now, return a placeholder
  return `webcal://squad.app/api/calendar/${teamId}.ics`;
}

/**
 * Copy calendar subscription URL to clipboard
 */
export async function copyCalendarUrl(teamId: string): Promise<boolean> {
  const url = getCalendarSubscriptionUrl(teamId);
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

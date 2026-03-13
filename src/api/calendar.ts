import type { Team } from '../types/database';

export interface CalendarSubscriptionInfo {
  httpsUrl: string;
  webcalUrl: string;
}

function getFunctionBaseUrl() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  return `${supabaseUrl}/functions/v1`;
}

export function getCalendarSubscription(team: Team | null): CalendarSubscriptionInfo | null {
  if (!team?.calendar_feed_token) return null;

  const httpsUrl = `${getFunctionBaseUrl()}/calendar-feed?token=${team.calendar_feed_token}`;
  const webcalUrl = httpsUrl.replace(/^https?:\/\//, 'webcal://');

  return {
    httpsUrl,
    webcalUrl,
  };
}

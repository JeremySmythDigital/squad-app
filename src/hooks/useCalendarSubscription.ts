import { useMemo } from 'react';
import { getCalendarSubscription } from '../api/calendar';
import type { Team } from '../types/database';

export function useCalendarSubscription(team: Team | null) {
  return useMemo(() => getCalendarSubscription(team), [team]);
}

import { supabase } from '../lib/supabase';
import type { EventRsvp, EventRsvpInsert, EventRsvpUpdate } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import { eventKeys } from './events';
import { dispatchNotifications } from './notifications';

export interface RsvpWithUser extends EventRsvp {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
  players: {
    id: string;
    name: string;
  } | null;
}

export interface RsvpCounts {
  attending: number;
  not_attending: number;
  maybe: number;
  total: number;
}

export const rsvpKeys = {
  all: ['rsvps'] as const,
  list: (eventId: string) => [...rsvpKeys.all, 'list', eventId] as const,
  userRsvps: (eventId: string, userId: string) => [...rsvpKeys.all, 'user', eventId, userId] as const,
  counts: (eventId: string) => [...rsvpKeys.all, 'counts', eventId] as const,
};

export async function getEventRsvps(eventId: string): Promise<RsvpWithUser[]> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      ),
      players (
        id,
        name
      )
    `)
    .eq('event_id', eventId)
    .order('created_at', { ascending: true });

  if (error) throw handleSupabaseError(error, 'fetch RSVPs');
  return data as RsvpWithUser[];
}

export async function getUserRsvps(eventId: string, userId: string): Promise<EventRsvp[]> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .select('*')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    throw handleSupabaseError(error, 'fetch user RSVPs');
  }
  return data || [];
}

export async function getRsvpCounts(eventId: string): Promise<RsvpCounts> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .select('status')
    .eq('event_id', eventId);

  if (error) throw handleSupabaseError(error, 'fetch RSVP counts');

  const counts: RsvpCounts = {
    attending: 0,
    not_attending: 0,
    maybe: 0,
    total: data.length,
  };

  data.forEach((rsvp) => {
    if (rsvp.status === 'attending') counts.attending++;
    else if (rsvp.status === 'not_attending') counts.not_attending++;
    else if (rsvp.status === 'maybe') counts.maybe++;
  });

  return counts;
}

export async function createRsvp(rsvp: EventRsvpInsert): Promise<EventRsvp> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .insert(rsvp)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'create RSVP');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: rsvpKeys.list(rsvp.event_id) });
  queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(rsvp.event_id) });
  queryClient.invalidateQueries({ queryKey: eventKeys.detail(rsvp.event_id) });
  void dispatchNotifications({
    type: 'rsvp_update',
    eventId: rsvp.event_id,
    actorId: rsvp.user_id,
    sourceId: data.id,
    sourceTable: 'event_rsvps',
    linkPath: `/events/${rsvp.event_id}`,
    title: 'RSVP updated',
    body: 'A team RSVP was submitted.',
  }).catch(() => undefined);

  return data;
}

export async function updateRsvp(
  rsvpId: string,
  eventId: string,
  updates: EventRsvpUpdate
): Promise<EventRsvp> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .update(updates)
    .eq('id', rsvpId)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'update RSVP');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: rsvpKeys.list(eventId) });
  queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(eventId) });
  void dispatchNotifications({
    type: 'rsvp_update',
    eventId,
    actorId: data.user_id,
    sourceId: data.id,
    sourceTable: 'event_rsvps',
    linkPath: `/events/${eventId}`,
    title: 'RSVP updated',
    body: 'A team RSVP was changed.',
  }).catch(() => undefined);

  return data;
}

export async function upsertRsvp(rsvp: EventRsvpInsert): Promise<EventRsvp> {
  const { data, error } = await supabase
    .from('event_rsvps')
    .upsert(rsvp, {
      onConflict: 'event_id,user_id,player_id',
    })
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'upsert RSVP');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: rsvpKeys.list(rsvp.event_id) });
  queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(rsvp.event_id) });
  void dispatchNotifications({
    type: 'rsvp_update',
    eventId: rsvp.event_id,
    actorId: rsvp.user_id,
    sourceId: data.id,
    sourceTable: 'event_rsvps',
    linkPath: `/events/${rsvp.event_id}`,
    title: 'RSVP updated',
    body: 'A team RSVP was updated.',
  }).catch(() => undefined);

  return data;
}

export async function deleteRsvp(rsvpId: string, eventId: string): Promise<void> {
  const { error } = await supabase
    .from('event_rsvps')
    .delete()
    .eq('id', rsvpId);

  if (error) throw handleSupabaseError(error, 'delete RSVP');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: rsvpKeys.list(eventId) });
  queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(eventId) });
}

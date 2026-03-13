import { supabase } from '../lib/supabase';
import type { Event, EventInsert, EventUpdate } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';

export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (teamId: string) => [...eventKeys.lists(), teamId] as const,
  details: () => [...eventKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
};

export async function getEvents(teamId: string): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('team_id', teamId)
    .order('start_time', { ascending: true });

  if (error) throw handleSupabaseError(error, 'fetch events');
  return data;
}

export async function getEvent(eventId: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .single();

  if (error) throw handleSupabaseError(error, 'fetch event');
  return data;
}

export async function createEvent(event: EventInsert): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert(event)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'create event');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.list(event.team_id) });

  return data;
}

export async function updateEvent(
  eventId: string,
  updates: EventUpdate
): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', eventId)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'update event');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.all });

  return data;
}

export async function deleteEvent(eventId: string, teamId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId);

  if (error) throw handleSupabaseError(error, 'delete event');

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.list(teamId) });
}

// Subscribe to realtime updates
export function subscribeToEvents(teamId: string, callback: () => void) {
  return supabase
    .channel(`events:${teamId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'events',
        filter: `team_id=eq.${teamId}`,
      },
      callback
    )
    .subscribe();
}
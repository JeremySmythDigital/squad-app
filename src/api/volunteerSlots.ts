import { supabase } from '../lib/supabase';
import type { VolunteerSlotInsert, VolunteerSlotWithProfile } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import { dispatchNotifications } from './notifications';

export const volunteerSlotKeys = {
  all: ['volunteerSlots'] as const,
  list: (eventId: string) => [...volunteerSlotKeys.all, 'list', eventId] as const,
};

export async function getVolunteerSlots(eventId: string): Promise<VolunteerSlotWithProfile[]> {
  const { data, error } = await supabase
    .from('volunteer_slots')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('event_id', eventId)
    .order('created_at', { ascending: true });

  if (error) throw handleSupabaseError(error, 'fetch volunteer slots');
  return (data || []).map((slot) => ({
    ...slot,
    profiles: Array.isArray(slot.profiles) ? slot.profiles[0] : slot.profiles,
  })) as VolunteerSlotWithProfile[];
}

export async function createVolunteerSlot(slot: VolunteerSlotInsert): Promise<VolunteerSlotWithProfile> {
  const { data, error } = await supabase
    .from('volunteer_slots')
    .insert(slot)
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .single();

  if (error) throw handleSupabaseError(error, 'create volunteer slot');

  queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(slot.event_id) });

  return {
    ...data,
    profiles: Array.isArray(data.profiles) ? data.profiles[0] : data.profiles,
  } as VolunteerSlotWithProfile;
}

export async function updateVolunteerSlot(
  slotId: string,
  eventId: string,
  updates: { assigned_to?: string | null; role?: string },
  actorId?: string
): Promise<VolunteerSlotWithProfile> {
  const { data, error } = await supabase
    .from('volunteer_slots')
    .update(updates)
    .eq('id', slotId)
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .single();

  if (error) throw handleSupabaseError(error, 'update volunteer slot');

  queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(eventId) });
  if (updates.assigned_to) {
    void dispatchNotifications({
      type: 'volunteer_reminder',
      eventId,
      actorId,
      recipientUserIds: [updates.assigned_to],
      sourceId: data.id,
      sourceTable: 'volunteer_slots',
      linkPath: `/events/${eventId}`,
      title: 'Volunteer slot assigned',
      body: `You are signed up for ${updates.role || data.role}.`,
    }).catch(() => undefined);
  }

  return {
    ...data,
    profiles: Array.isArray(data.profiles) ? data.profiles[0] : data.profiles,
  } as VolunteerSlotWithProfile;
}

export async function deleteVolunteerSlot(slotId: string, eventId: string): Promise<void> {
  const { error } = await supabase
    .from('volunteer_slots')
    .delete()
    .eq('id', slotId);

  if (error) throw handleSupabaseError(error, 'delete volunteer slot');

  queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(eventId) });
}

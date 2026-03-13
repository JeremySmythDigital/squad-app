import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getEventRsvps,
  getUserRsvps,
  getRsvpCounts,
  createRsvp,
  updateRsvp,
  upsertRsvp,
  deleteRsvp,
  rsvpKeys,
} from '../api/rsvp';
import type { EventRsvpInsert, EventRsvpUpdate } from '../types/database';

export function useEventRsvps(eventId: string) {
  return useQuery({
    queryKey: rsvpKeys.list(eventId),
    queryFn: () => getEventRsvps(eventId),
    enabled: !!eventId,
  });
}

export function useUserRsvps(eventId: string, userId: string | undefined) {
  return useQuery({
    queryKey: rsvpKeys.userRsvps(eventId, userId || ''),
    queryFn: () => getUserRsvps(eventId, userId!),
    enabled: !!eventId && !!userId,
  });
}

export function useRsvpCounts(eventId: string) {
  return useQuery({
    queryKey: rsvpKeys.counts(eventId),
    queryFn: () => getRsvpCounts(eventId),
    enabled: !!eventId,
  });
}

export function useCreateRsvp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rsvp: EventRsvpInsert) => createRsvp(rsvp),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: rsvpKeys.list(variables.event_id) });
      queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(variables.event_id) });
    },
  });
}

export function useUpdateRsvp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ rsvpId, eventId, updates }: { rsvpId: string; eventId: string; updates: EventRsvpUpdate }) =>
      updateRsvp(rsvpId, eventId, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: rsvpKeys.list(variables.eventId) });
      queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(variables.eventId) });
    },
  });
}

export function useUpsertRsvp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rsvp: EventRsvpInsert) => upsertRsvp(rsvp),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: rsvpKeys.list(variables.event_id) });
      queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(variables.event_id) });
    },
  });
}

export function useDeleteRsvp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ rsvpId, eventId }: { rsvpId: string; eventId: string }) =>
      deleteRsvp(rsvpId, eventId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: rsvpKeys.list(variables.eventId) });
      queryClient.invalidateQueries({ queryKey: rsvpKeys.counts(variables.eventId) });
    },
  });
}

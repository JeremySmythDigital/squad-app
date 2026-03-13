import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  eventKeys
} from '../api/events';
import type { EventInsert, EventUpdate } from '../types/database';

export function useEvents(teamId: string) {
  return useQuery({
    queryKey: eventKeys.list(teamId),
    queryFn: () => getEvents(teamId),
    enabled: !!teamId,
  });
}

export function useEvent(eventId: string) {
  return useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: () => getEvent(eventId),
    enabled: !!eventId,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (event: EventInsert) => createEvent(event),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(variables.team_id) });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, updates }: { eventId: string; updates: EventUpdate }) =>
      updateEvent(eventId, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(data.team_id) });
      queryClient.invalidateQueries({ queryKey: eventKeys.detail(data.id) });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, teamId }: { eventId: string; teamId: string }) =>
      deleteEvent(eventId, teamId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(variables.teamId) });
    },
  });
}
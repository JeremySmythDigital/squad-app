import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createVolunteerSlot,
  deleteVolunteerSlot,
  getVolunteerSlots,
  updateVolunteerSlot,
  volunteerSlotKeys,
} from '../api/volunteerSlots';
import type { VolunteerSlotInsert } from '../types/database';

export function useVolunteerSlots(eventId: string) {
  return useQuery({
    queryKey: volunteerSlotKeys.list(eventId),
    queryFn: () => getVolunteerSlots(eventId),
    enabled: !!eventId,
  });
}

export function useCreateVolunteerSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slot: VolunteerSlotInsert) => createVolunteerSlot(slot),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(variables.event_id) });
    },
  });
}

export function useUpdateVolunteerSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      slotId,
      eventId,
      actorId,
      updates,
    }: {
      slotId: string;
      eventId: string;
      actorId?: string;
      updates: { assigned_to?: string | null; role?: string };
    }) => updateVolunteerSlot(slotId, eventId, updates, actorId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(variables.eventId) });
    },
  });
}

export function useDeleteVolunteerSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slotId, eventId }: { slotId: string; eventId: string }) =>
      deleteVolunteerSlot(slotId, eventId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerSlotKeys.list(variables.eventId) });
    },
  });
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPracticePlans,
  getPracticePlan,
  getPracticePlanForEvent,
  createPracticePlan,
  updatePracticePlan,
  deletePracticePlan,
  practicePlanKeys,
} from '../api/practicePlans';
import type { PracticePlanInsert, DrillInsert } from '../types/database';

export function usePracticePlans(teamId: string) {
  return useQuery({
    queryKey: practicePlanKeys.list(teamId),
    queryFn: () => getPracticePlans(teamId),
    enabled: !!teamId,
  });
}

export function usePracticePlan(planId: string) {
  return useQuery({
    queryKey: practicePlanKeys.detail(planId),
    queryFn: () => getPracticePlan(planId),
    enabled: !!planId,
  });
}

export function usePracticePlanForEvent(eventId: string) {
  return useQuery({
    queryKey: practicePlanKeys.byEvent(eventId),
    queryFn: () => getPracticePlanForEvent(eventId),
    enabled: !!eventId,
  });
}

export function useCreatePracticePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      plan,
      drills,
    }: {
      plan: PracticePlanInsert;
      drills: Omit<DrillInsert, 'practice_plan_id'>[];
    }) => createPracticePlan(plan, drills),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(variables.plan.team_id) });
    },
  });
}

export function useUpdatePracticePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      planId,
      teamId,
      updates,
      drills,
    }: {
      planId: string;
      teamId: string;
      updates: Partial<PracticePlanInsert>;
      drills?: Omit<DrillInsert, 'practice_plan_id'>[];
    }) => updatePracticePlan(planId, teamId, updates, drills),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(variables.teamId) });
      queryClient.invalidateQueries({ queryKey: practicePlanKeys.detail(variables.planId) });
    },
  });
}

export function useDeletePracticePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ planId, teamId }: { planId: string; teamId: string }) =>
      deletePracticePlan(planId, teamId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(variables.teamId) });
    },
  });
}

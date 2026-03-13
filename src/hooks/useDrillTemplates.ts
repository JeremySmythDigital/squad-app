import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDrillTemplate, drillTemplateKeys, getDrillTemplates } from '../api/drillTemplates';
import type { DrillTemplateInsert } from '../types/database';

export function useDrillTemplates(teamId: string) {
  return useQuery({
    queryKey: drillTemplateKeys.list(teamId),
    queryFn: () => getDrillTemplates(teamId),
    enabled: !!teamId,
  });
}

export function useCreateDrillTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (template: DrillTemplateInsert) => createDrillTemplate(template),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: drillTemplateKeys.list(variables.team_id) });
    },
  });
}

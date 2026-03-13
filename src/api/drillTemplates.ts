import { supabase } from '../lib/supabase';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import type { DrillTemplate, DrillTemplateInsert } from '../types/database';

export const drillTemplateKeys = {
  all: ['drillTemplates'] as const,
  list: (teamId: string) => [...drillTemplateKeys.all, teamId] as const,
};

export async function getDrillTemplates(teamId: string): Promise<DrillTemplate[]> {
  const { data, error } = await supabase
    .from('drill_templates')
    .select('*')
    .eq('team_id', teamId)
    .order('name', { ascending: true });

  if (error) throw handleSupabaseError(error, 'fetch drill templates');
  return data ?? [];
}

export async function createDrillTemplate(template: DrillTemplateInsert): Promise<DrillTemplate> {
  const { data, error } = await supabase
    .from('drill_templates')
    .insert(template)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'create drill template');

  queryClient.invalidateQueries({ queryKey: drillTemplateKeys.list(template.team_id) });

  return data;
}

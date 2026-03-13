import { supabase } from '../lib/supabase';
import type { PracticePlan, PracticePlanInsert, Drill, DrillInsert } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';

export interface PracticePlanWithDrills extends PracticePlan {
  drills: Drill[];
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
  events: {
    id: string;
    title: string;
    start_time: string;
    type: string;
  } | null;
}

export const practicePlanKeys = {
  all: ['practicePlans'] as const,
  lists: () => [...practicePlanKeys.all, 'list'] as const,
  list: (teamId: string) => [...practicePlanKeys.all, 'list', teamId] as const,
  detail: (id: string) => [...practicePlanKeys.all, 'detail', id] as const,
  byEvent: (eventId: string) => [...practicePlanKeys.all, 'event', eventId] as const,
};

export async function getPracticePlans(teamId: string): Promise<PracticePlanWithDrills[]> {
  const { data: plans, error: plansError } = await supabase
    .from('practice_plans')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      ),
      events (
        id,
        title,
        start_time,
        type
      )
    `)
    .eq('team_id', teamId)
    .order('created_at', { ascending: false });

  if (plansError) throw handleSupabaseError(plansError, 'fetch practice plans');
  if (!plans) return [];

  // Get drills for all plans
  const planIds = plans.map((p) => p.id);
  const { data: drills, error: drillsError } = await supabase
    .from('drills')
    .select('*')
    .in('practice_plan_id', planIds)
    .order('order_index', { ascending: true });

  if (drillsError) throw handleSupabaseError(drillsError, 'fetch drills');

  // Group drills by plan
  const drillsByPlan: Record<string, Drill[]> = {};
  (drills || []).forEach((drill) => {
    if (!drillsByPlan[drill.practice_plan_id]) {
      drillsByPlan[drill.practice_plan_id] = [];
    }
    drillsByPlan[drill.practice_plan_id].push(drill);
  });

  return plans.map((plan) => ({
    ...plan,
    profiles: Array.isArray(plan.profiles) ? plan.profiles[0] : plan.profiles,
    events: Array.isArray(plan.events) ? plan.events[0] : plan.events,
    drills: drillsByPlan[plan.id] || [],
  })) as PracticePlanWithDrills[];
}

export async function getPracticePlan(planId: string): Promise<PracticePlanWithDrills | null> {
  const { data: plan, error: planError } = await supabase
    .from('practice_plans')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      ),
      events (
        id,
        title,
        start_time,
        type
      )
    `)
    .eq('id', planId)
    .single();

  if (planError) throw handleSupabaseError(planError, 'fetch practice plan');
  if (!plan) return null;

  const { data: drills, error: drillsError } = await supabase
    .from('drills')
    .select('*')
    .eq('practice_plan_id', planId)
    .order('order_index', { ascending: true });

  if (drillsError) throw handleSupabaseError(drillsError, 'fetch drills');

  return {
    ...plan,
    profiles: Array.isArray(plan.profiles) ? plan.profiles[0] : plan.profiles,
    events: Array.isArray(plan.events) ? plan.events[0] : plan.events,
    drills: drills || [],
  } as PracticePlanWithDrills;
}

export async function getPracticePlanForEvent(eventId: string): Promise<PracticePlanWithDrills | null> {
  const { data: plan, error } = await supabase
    .from('practice_plans')
    .select('id')
    .eq('event_id', eventId)
    .maybeSingle();

  if (error) throw handleSupabaseError(error, 'fetch practice plan for event');
  if (!plan) return null;

  return getPracticePlan(plan.id);
}

export async function createPracticePlan(
  plan: PracticePlanInsert,
  drills: Omit<DrillInsert, 'practice_plan_id'>[]
): Promise<PracticePlanWithDrills> {
  // Create the plan
  const { data: newPlan, error: planError } = await supabase
    .from('practice_plans')
    .insert(plan)
    .select()
    .single();

  if (planError) throw handleSupabaseError(planError, 'create practice plan');

  // Create the drills
  if (drills.length > 0) {
    const drillsWithPlanId = drills.map((drill, index) => ({
      ...drill,
      practice_plan_id: newPlan.id,
      order_index: index,
    }));

    const { error: drillsError } = await supabase
      .from('drills')
      .insert(drillsWithPlanId);

    if (drillsError) throw handleSupabaseError(drillsError, 'create drills');
  }

  queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(plan.team_id) });
  if (plan.event_id) {
    queryClient.invalidateQueries({ queryKey: practicePlanKeys.byEvent(plan.event_id) });
  }

  return getPracticePlan(newPlan.id) as Promise<PracticePlanWithDrills>;
}

export async function updatePracticePlan(
  planId: string,
  teamId: string,
  updates: Partial<PracticePlanInsert>,
  drills?: Omit<DrillInsert, 'practice_plan_id'>[]
): Promise<PracticePlanWithDrills> {
  const existingPlan = await getPracticePlan(planId);

  // Update the plan
  const { error: planError } = await supabase
    .from('practice_plans')
    .update(updates)
    .eq('id', planId);

  if (planError) throw handleSupabaseError(planError, 'update practice plan');

  // If drills provided, delete existing and insert new
  if (drills !== undefined) {
    const { error: deleteError } = await supabase
      .from('drills')
      .delete()
      .eq('practice_plan_id', planId);

    if (deleteError) throw handleSupabaseError(deleteError, 'delete drills');

    if (drills.length > 0) {
      const drillsWithPlanId = drills.map((drill, index) => ({
        ...drill,
        practice_plan_id: planId,
        order_index: index,
      }));

      const { error: drillsError } = await supabase
        .from('drills')
        .insert(drillsWithPlanId);

      if (drillsError) throw handleSupabaseError(drillsError, 'create drills');
    }
  }

  queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(teamId) });
  queryClient.invalidateQueries({ queryKey: practicePlanKeys.detail(planId) });
  if (existingPlan?.event_id) {
    queryClient.invalidateQueries({ queryKey: practicePlanKeys.byEvent(existingPlan.event_id) });
  }
  if (updates.event_id) {
    queryClient.invalidateQueries({ queryKey: practicePlanKeys.byEvent(updates.event_id) });
  }

  return getPracticePlan(planId) as Promise<PracticePlanWithDrills>;
}

export async function deletePracticePlan(planId: string, teamId: string): Promise<void> {
  const existingPlan = await getPracticePlan(planId);

  // Drills will be deleted automatically via cascade
  const { error } = await supabase
    .from('practice_plans')
    .delete()
    .eq('id', planId);

  if (error) throw handleSupabaseError(error, 'delete practice plan');

  queryClient.invalidateQueries({ queryKey: practicePlanKeys.list(teamId) });
  if (existingPlan?.event_id) {
    queryClient.invalidateQueries({ queryKey: practicePlanKeys.byEvent(existingPlan.event_id) });
  }
}

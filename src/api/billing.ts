import { supabase } from '../lib/supabase';
import { handleSupabaseError } from './supabase';
import type { Subscription } from '../types/database';

export const billingKeys = {
  all: ['billing'] as const,
  status: (teamId: string) => [...billingKeys.all, 'status', teamId] as const,
};

export async function getBillingStatus(teamId: string): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('team_id', teamId)
    .maybeSingle();

  if (error) throw handleSupabaseError(error, 'fetch billing status');
  return data;
}

export async function createCheckoutSession(teamId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('billing-checkout', {
    body: { teamId, origin: window.location.origin },
  });

  if (error) throw handleSupabaseError(error, 'create checkout session');
  return data?.url ?? '';
}

export async function createBillingPortalSession(teamId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('billing-portal', {
    body: { teamId, origin: window.location.origin },
  });

  if (error) throw handleSupabaseError(error, 'create billing portal session');
  return data?.url ?? '';
}

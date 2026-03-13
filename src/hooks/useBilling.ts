import { useMutation, useQuery } from '@tanstack/react-query';
import {
  billingKeys,
  createBillingPortalSession,
  createCheckoutSession,
  getBillingStatus,
} from '../api/billing';

export function useBillingStatus(teamId: string) {
  return useQuery({
    queryKey: billingKeys.status(teamId),
    queryFn: () => getBillingStatus(teamId),
    enabled: !!teamId,
  });
}

export function useCreateCheckoutSession() {
  return useMutation({
    mutationFn: (teamId: string) => createCheckoutSession(teamId),
  });
}

export function useCreateBillingPortalSession() {
  return useMutation({
    mutationFn: (teamId: string) => createBillingPortalSession(teamId),
  });
}

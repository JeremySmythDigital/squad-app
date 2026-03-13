import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  dispatchNotifications,
  getNotificationPreferences,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationKeys,
  savePushSubscription,
  updateNotificationPreferences,
} from '../api/notifications';
import type {
  NotificationPreferenceUpdate,
  PushSubscriptionInsert,
} from '../types/database';

export function useNotifications(userId: string | undefined) {
  return useQuery({
    queryKey: notificationKeys.list(userId || ''),
    queryFn: () => getNotifications(userId || ''),
    enabled: !!userId,
    refetchInterval: 30000,
  });
}

export function useNotificationPreferences(userId: string | undefined) {
  return useQuery({
    queryKey: notificationKeys.preferences(userId || ''),
    queryFn: () => getNotificationPreferences(userId || ''),
    enabled: !!userId,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => markAllNotificationsRead(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useUpdateNotificationPreferences(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: NotificationPreferenceUpdate) =>
      updateNotificationPreferences(userId || '', updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.preferences(userId || '') });
    },
  });
}

export function useSavePushSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subscription: PushSubscriptionInsert) => savePushSubscription(subscription),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.push(variables.user_id) });
    },
  });
}

export function useDispatchNotifications() {
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => dispatchNotifications(payload),
  });
}

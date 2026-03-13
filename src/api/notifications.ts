import { supabase } from '../lib/supabase';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import type {
  Notification as AppNotification,
  NotificationPreference,
  NotificationPreferenceUpdate,
  PushSubscriptionInsert,
} from '../types/database';

export interface NotificationWithMeta extends AppNotification {
  teams?: {
    id: string;
    name: string;
  } | null;
}

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (userId: string) => [...notificationKeys.all, 'list', userId] as const,
  unread: (userId: string) => [...notificationKeys.all, 'unread', userId] as const,
  preferences: (userId: string) => [...notificationKeys.all, 'preferences', userId] as const,
  push: (userId: string) => [...notificationKeys.all, 'push', userId] as const,
};

export async function getNotifications(userId: string): Promise<NotificationWithMeta[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select(`
      *,
      teams (
        id,
        name
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw handleSupabaseError(error, 'fetch notifications');

  return (data || []).map((item) => ({
    ...item,
    teams: Array.isArray(item.teams) ? item.teams[0] : item.teams,
  })) as NotificationWithMeta[];
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId);

  if (error) throw handleSupabaseError(error, 'mark notification read');

  queryClient.invalidateQueries({ queryKey: notificationKeys.all });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .is('read_at', null);

  if (error) throw handleSupabaseError(error, 'mark all notifications read');

  queryClient.invalidateQueries({ queryKey: notificationKeys.all });
}

export async function getNotificationPreferences(userId: string): Promise<NotificationPreference> {
  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw handleSupabaseError(error, 'fetch notification preferences');

  if (data) return data;

  const defaults = {
    user_id: userId,
    push_enabled: true,
    in_app_enabled: true,
    announcement_enabled: true,
    comment_enabled: true,
    event_reminder_enabled: true,
    volunteer_reminder_enabled: true,
    rsvp_update_enabled: true,
    billing_enabled: true,
  };

  const { data: inserted, error: insertError } = await supabase
    .from('notification_preferences')
    .upsert(defaults)
    .select()
    .single();

  if (insertError) throw handleSupabaseError(insertError, 'create notification preferences');

  return inserted;
}

export async function updateNotificationPreferences(
  userId: string,
  updates: NotificationPreferenceUpdate
): Promise<NotificationPreference> {
  const { data, error } = await supabase
    .from('notification_preferences')
    .upsert({
      user_id: userId,
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'update notification preferences');

  queryClient.invalidateQueries({ queryKey: notificationKeys.preferences(userId) });

  return data;
}

export async function savePushSubscription(subscription: PushSubscriptionInsert): Promise<void> {
  const { error } = await supabase
    .from('push_subscriptions')
    .upsert(subscription, { onConflict: 'endpoint' });

  if (error) throw handleSupabaseError(error, 'save push subscription');

  queryClient.invalidateQueries({ queryKey: notificationKeys.push(subscription.user_id) });
}

export async function dispatchNotifications(payload: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.functions.invoke('notification-dispatcher', {
    body: payload,
  });

  if (error) {
    throw handleSupabaseError(error, 'dispatch notifications');
  }

  queryClient.invalidateQueries({ queryKey: notificationKeys.all });
}

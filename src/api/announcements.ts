import { supabase } from '../lib/supabase';
import type { Announcement, AnnouncementInsert, AnnouncementUpdate, AnnouncementRead } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import { dispatchNotifications } from './notifications';

export interface AnnouncementWithAuthor extends Announcement {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
  read_count?: number;
  is_read?: boolean;
}

export interface AnnouncementReadWithUser extends AnnouncementRead {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
}

export const announcementKeys = {
  all: ['announcements'] as const,
  lists: () => [...announcementKeys.all, 'list'] as const,
  list: (teamId: string) => [...announcementKeys.all, 'list', teamId] as const,
  detail: (id: string) => [...announcementKeys.all, 'detail', id] as const,
  reads: (announcementId: string) => [...announcementKeys.all, 'reads', announcementId] as const,
};

export async function getAnnouncements(teamId: string, userId?: string): Promise<AnnouncementWithAuthor[]> {
  // Get announcements
  const { data: announcements, error: AnnouncementsError } = await supabase
    .from('announcements')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('team_id', teamId)
    .order('created_at', { ascending: false });

  if (AnnouncementsError) throw handleSupabaseError(AnnouncementsError, 'fetch announcements');

  if (!announcements) return [];

  // Get read status for current user
  let readStatus: Record<string, boolean> = {};
  if (userId) {
    const { data: reads } = await supabase
      .from('announcement_reads')
      .select('announcement_id')
      .eq('user_id', userId);

    if (reads) {
      readStatus = reads.reduce((acc, r) => {
        acc[r.announcement_id] = true;
        return acc;
      }, {} as Record<string, boolean>);
    }
  }

  // Get read counts
  const { data: readCounts } = await supabase
    .from('announcement_reads')
    .select('announcement_id');

  const countMap: Record<string, number> = {};
  if (readCounts) {
    readCounts.forEach((r) => {
      countMap[r.announcement_id] = (countMap[r.announcement_id] || 0) + 1;
    });
  }

  return announcements.map((a) => ({
    ...a,
    profiles: Array.isArray(a.profiles) ? a.profiles[0] : a.profiles,
    read_count: countMap[a.id] || 0,
    is_read: readStatus[a.id] || false,
  })) as AnnouncementWithAuthor[];
}

export async function getAnnouncement(announcementId: string, userId?: string): Promise<AnnouncementWithAuthor | null> {
  const { data: announcement, error } = await supabase
    .from('announcements')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('id', announcementId)
    .single();

  if (error) throw handleSupabaseError(error, 'fetch announcement');
  if (!announcement) return null;

  // Get read status
  let isRead = false;
  if (userId) {
    const { data: read } = await supabase
      .from('announcement_reads')
      .select('id')
      .eq('announcement_id', announcementId)
      .eq('user_id', userId)
      .single();
    isRead = !!read;
  }

  // Get read count
  const { count } = await supabase
    .from('announcement_reads')
    .select('*', { count: 'exact', head: true })
    .eq('announcement_id', announcementId);

  return {
    ...announcement,
    profiles: Array.isArray(announcement.profiles) ? announcement.profiles[0] : announcement.profiles,
    read_count: count || 0,
    is_read: isRead,
  } as AnnouncementWithAuthor;
}

export async function createAnnouncement(announcement: AnnouncementInsert): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .insert(announcement)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'create announcement');

  queryClient.invalidateQueries({ queryKey: announcementKeys.list(announcement.team_id) });
  void dispatchNotifications({
    type: 'announcement',
    teamId: announcement.team_id,
    actorId: announcement.created_by,
    sourceId: data.id,
    sourceTable: 'announcements',
    linkPath: '/announcements',
    title: announcement.title,
    body: announcement.body || 'A new announcement was posted.',
  }).catch(() => undefined);

  return data;
}

export async function updateAnnouncement(
  announcementId: string,
  teamId: string,
  updates: AnnouncementUpdate
): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .update(updates)
    .eq('id', announcementId)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'update announcement');

  queryClient.invalidateQueries({ queryKey: announcementKeys.list(teamId) });
  queryClient.invalidateQueries({ queryKey: announcementKeys.detail(announcementId) });

  return data;
}

export async function deleteAnnouncement(announcementId: string, teamId: string): Promise<void> {
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', announcementId);

  if (error) throw handleSupabaseError(error, 'delete announcement');

  queryClient.invalidateQueries({ queryKey: announcementKeys.list(teamId) });
}

export async function markAnnouncementRead(announcementId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('announcement_reads')
    .upsert({
      announcement_id: announcementId,
      user_id: userId,
      read_at: new Date().toISOString(),
    }, {
      onConflict: 'announcement_id,user_id',
    });

  if (error) throw handleSupabaseError(error, 'mark announcement read');

  queryClient.invalidateQueries({ queryKey: announcementKeys.all });
  queryClient.invalidateQueries({ queryKey: announcementKeys.detail(announcementId) });
  queryClient.invalidateQueries({ queryKey: announcementKeys.reads(announcementId) });
}

export async function getAnnouncementReads(announcementId: string): Promise<AnnouncementReadWithUser[]> {
  const { data, error } = await supabase
    .from('announcement_reads')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('announcement_id', announcementId)
    .order('read_at', { ascending: false });

  if (error) throw handleSupabaseError(error, 'fetch announcement reads');

  return data.map((r) => ({
    ...r,
    profiles: Array.isArray(r.profiles) ? r.profiles[0] : r.profiles,
  })) as AnnouncementReadWithUser[];
}

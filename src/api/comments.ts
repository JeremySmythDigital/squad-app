import { supabase } from '../lib/supabase';
import type { CommentInsert, CommentWithProfile } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';
import { dispatchNotifications } from './notifications';

export const commentKeys = {
  all: ['comments'] as const,
  list: (eventId: string) => [...commentKeys.all, 'list', eventId] as const,
};

export async function getEventComments(eventId: string): Promise<CommentWithProfile[]> {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('event_id', eventId)
    .order('created_at', { ascending: true });

  if (error) throw handleSupabaseError(error, 'fetch comments');
  return (data || []).map((comment) => ({
    ...comment,
    profiles: Array.isArray(comment.profiles) ? comment.profiles[0] : comment.profiles,
  })) as CommentWithProfile[];
}

export async function createComment(comment: CommentInsert): Promise<CommentWithProfile> {
  const { data, error } = await supabase
    .from('comments')
    .insert(comment)
    .select(`
      *,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .single();

  if (error) throw handleSupabaseError(error, 'create comment');

  queryClient.invalidateQueries({ queryKey: commentKeys.list(comment.event_id) });
  void dispatchNotifications({
    type: 'comment',
    eventId: comment.event_id,
    actorId: comment.created_by,
    sourceId: data.id,
    sourceTable: 'comments',
    linkPath: `/events/${comment.event_id}`,
    title: 'New event comment',
    body: comment.content,
  }).catch(() => undefined);

  return {
    ...data,
    profiles: Array.isArray(data.profiles) ? data.profiles[0] : data.profiles,
  } as CommentWithProfile;
}

export async function deleteComment(commentId: string, eventId: string): Promise<void> {
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId);

  if (error) throw handleSupabaseError(error, 'delete comment');

  queryClient.invalidateQueries({ queryKey: commentKeys.list(eventId) });
}

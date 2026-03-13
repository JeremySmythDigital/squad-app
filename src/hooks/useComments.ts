import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commentKeys, createComment, deleteComment, getEventComments } from '../api/comments';
import type { CommentInsert } from '../types/database';

export function useEventComments(eventId: string) {
  return useQuery({
    queryKey: commentKeys.list(eventId),
    queryFn: () => getEventComments(eventId),
    enabled: !!eventId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (comment: CommentInsert) => createComment(comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.list(variables.event_id) });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, eventId }: { commentId: string; eventId: string }) =>
      deleteComment(commentId, eventId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.list(variables.eventId) });
    },
  });
}

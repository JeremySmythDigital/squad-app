import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useDeleteComment, useCreateComment, useEventComments } from '../../hooks/useComments';
import { useToastActions } from '../../hooks/useToastActions';
import { Button } from '../ui';

interface EventCommentsProps {
  eventId: string;
  canModerate: boolean;
}

export function EventComments({ eventId, canModerate }: EventCommentsProps) {
  const { user } = useAuth();
  const { data: comments = [], isLoading } = useEventComments(eventId);
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();
  const toast = useToastActions();
  const [draft, setDraft] = useState('');

  const handleCreateComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast.error('Please sign in to comment');
      return;
    }

    const content = draft.trim();
    if (!content) return;

    try {
      await createComment.mutateAsync({
        event_id: eventId,
        content,
        created_by: user.id,
      });
      setDraft('');
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment.mutateAsync({ commentId, eventId });
      toast.success('Comment removed');
    } catch {
      toast.error('Failed to remove comment');
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreateComment} className="space-y-3">
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={3}
          maxLength={500}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:ring-2 focus:ring-primary"
          placeholder="Add a comment for this event..."
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 dark:text-gray-400">{draft.length}/500</span>
          <Button type="submit" size="sm" isLoading={createComment.isPending} disabled={!draft.trim()}>
            Post Comment
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="animate-pulse h-24 rounded-lg bg-gray-100"></div>
      ) : comments.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
          No comments yet. Start the event thread here.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const canDelete = canModerate || comment.created_by === user?.id;

            return (
              <div key={comment.id} className="rounded-lg border border-gray-200 p-4">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-text">
                      {comment.profiles?.full_name || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {new Date(comment.created_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteComment(comment.id)}
                      isLoading={deleteComment.isPending}
                    >
                      Delete
                    </Button>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-sm text-gray-700">{comment.content}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

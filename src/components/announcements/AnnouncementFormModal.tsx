import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateAnnouncement, useUpdateAnnouncement } from '../../hooks/useAnnouncements';
import { useToastActions } from '../../hooks/useToastActions';
import { useAuth } from '../../hooks/useAuth';
import { useTeam } from '../../hooks/useTeam';
import { announcementSchema, type AnnouncementForm as AnnouncementFormData } from '../../schemas';
import type { Announcement } from '../../types/database';
import { Input, Textarea } from '../form';
import { Button } from '../ui';

interface AnnouncementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcement?: Announcement | null;
  onSuccess?: () => void;
}

export function AnnouncementFormModal({ isOpen, onClose, announcement, onSuccess }: AnnouncementFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const toast = useToastActions();
  const { user } = useAuth();
  const { currentTeam } = useTeam();

  const isEditing = !!announcement;

  const form = useForm<AnnouncementFormData>({
    resolver: zodResolver(announcementSchema),
    defaultValues: announcement
      ? {
          title: announcement.title,
          body: announcement.body || '',
          priority: announcement.priority,
        }
      : {
          title: '',
          body: '',
          priority: false,
        },
  });

  const handleSubmit = async (data: AnnouncementFormData) => {
    if (!currentTeam || !user) {
      toast.error('No team selected');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing && announcement) {
        await updateAnnouncement.mutateAsync({
          announcementId: announcement.id,
          teamId: currentTeam.id,
          updates: {
            title: data.title,
            body: data.body,
            priority: data.priority,
          },
        });
        toast.success('Announcement updated');
      } else {
        await createAnnouncement.mutateAsync({
          team_id: currentTeam.id,
          title: data.title,
          body: data.body,
          priority: data.priority,
          created_by: user.id,
        });
        toast.success('Announcement posted');
      }

      form.reset();
      onSuccess?.();
      onClose();
    } catch {
      toast.error(isEditing ? 'Failed to update announcement' : 'Failed to create announcement');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-text">
              {isEditing ? 'Edit Announcement' : 'New Announcement'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <Input<AnnouncementFormData>
                name="title"
                label="Title"
                placeholder="e.g., Practice cancelled tomorrow"
                disabled={isSubmitting}
              />

              <Textarea<AnnouncementFormData>
                name="body"
                label="Message"
                placeholder="Share the details with your team..."
                rows={4}
                disabled={isSubmitting}
                maxLength={5000}
              />

              <div className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  id="priority"
                  {...form.register('priority')}
                  className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="priority" className="text-sm text-gray-700">
                  <span className="font-medium">Pin this announcement</span>
                  <span className="block text-gray-600 dark:text-gray-400">Important announcements appear at the top</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  isLoading={isSubmitting}
                >
                  {isEditing ? 'Save Changes' : 'Post Announcement'}
                </Button>
              </div>
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}

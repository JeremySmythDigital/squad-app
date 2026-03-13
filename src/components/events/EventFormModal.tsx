import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateEvent, useUpdateEvent } from '../../hooks/useEvents';
import { useToastActions } from '../../hooks/useToastActions';
import { eventSchema, type EventForm as EventFormData } from '../../schemas';
import type { Event } from '../../types/database';
import { Input, Select, Textarea } from '../form';
import { Button } from '../ui';
import { useAuth } from '../../hooks/useAuth';
import { useTeam } from '../../hooks/useTeam';

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  event?: Event | null;
  onSuccess?: () => void;
}

export function EventFormModal({ isOpen, onClose, event, onSuccess }: EventFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const toast = useToastActions();
  const { user } = useAuth();
  const { currentTeam } = useTeam();

  const isEditing = !!event;

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: event
      ? {
          title: event.title,
          type: event.type,
          startTime: event.start_time.slice(0, 16), // datetime-local format
          endTime: event.end_time?.slice(0, 16) || '',
          location: event.location || '',
          locationUrl: event.location_url || '',
          opponent: event.opponent || '',
          notes: event.notes || '',
          rsvpDeadline: event.rsvp_deadline?.slice(0, 16) || '',
        }
      : {
          title: '',
          type: 'practice',
          startTime: '',
          endTime: '',
          location: '',
          locationUrl: '',
          opponent: '',
          notes: '',
          rsvpDeadline: '',
        },
  });

  const handleSubmit = async (data: EventFormData) => {
    if (!currentTeam || !user) {
      toast.error('No team selected');
      return;
    }

    setIsSubmitting(true);

    try {
      const eventData = {
        team_id: currentTeam.id,
        title: data.title,
        type: data.type,
        start_time: new Date(data.startTime).toISOString(),
        end_time: data.endTime ? new Date(data.endTime).toISOString() : null,
        location: data.location || null,
        location_url: data.locationUrl || null,
        opponent: data.type === 'game' ? data.opponent || null : null,
        notes: data.notes || null,
        rsvp_deadline: data.rsvpDeadline ? new Date(data.rsvpDeadline).toISOString() : null,
        created_by: user.id,
      };

      if (isEditing && event) {
        await updateEvent.mutateAsync({
          eventId: event.id,
          updates: eventData,
        });
        toast.success('Event updated successfully');
      } else {
        await createEvent.mutateAsync(eventData);
        toast.success('Event created successfully');
      }

      onSuccess?.();
      onClose();
    } catch {
      toast.error(isEditing ? 'Failed to update event' : 'Failed to create event');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const typeOptions = [
    { value: 'game', label: 'Game' },
    { value: 'practice', label: 'Practice' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-text">
              {isEditing ? 'Edit Event' : 'New Event'}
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
              <Input<EventFormData>
                name="title"
                label="Event Title"
                placeholder="e.g., Game vs. Lions Academy"
                disabled={isSubmitting}
              />

              <Select<EventFormData>
                name="type"
                label="Event Type"
                options={typeOptions}
                disabled={isSubmitting}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input<EventFormData>
                  name="startTime"
                  label="Start Time"
                  type="datetime-local"
                  disabled={isSubmitting}
                />
                <Input<EventFormData>
                  name="endTime"
                  label="End Time"
                  type="datetime-local"
                  disabled={isSubmitting}
                />
              </div>

              <Input<EventFormData>
                name="location"
                label="Location"
                placeholder="e.g., City Fields, Field 3"
                disabled={isSubmitting}
              />

              <Input<EventFormData>
                name="locationUrl"
                label="Map Link (optional)"
                type="url"
                placeholder="https://maps.google.com/..."
                disabled={isSubmitting}
              />

              {form.watch('type') === 'game' && (
                <Input<EventFormData>
                  name="opponent"
                  label="Opponent (optional)"
                  placeholder="e.g., Tigers"
                  disabled={isSubmitting}
                />
              )}

              <Input<EventFormData>
                name="rsvpDeadline"
                label="RSVP Deadline (optional)"
                type="datetime-local"
                disabled={isSubmitting}
              />

              <Textarea<EventFormData>
                name="notes"
                label="Notes (optional)"
                placeholder="Additional details..."
                rows={3}
                disabled={isSubmitting}
              />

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
                  {isEditing ? 'Save Changes' : 'Create Event'}
                </Button>
              </div>
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}

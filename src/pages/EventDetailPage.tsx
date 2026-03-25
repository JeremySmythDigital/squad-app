import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEvent, useDeleteEvent } from '../hooks/useEvents';
import { usePracticePlanForEvent } from '../hooks/usePracticePlans';
import { useTeam } from '../hooks/useTeam';
import { useAuth } from '../hooks/useAuth';
import { useToastActions } from '../hooks/useToastActions';
import { Button, Badge } from '../components/ui';
import { EventFormModal } from '../components/events/EventFormModal';
import { EventComments } from '../components/events/EventComments';
import { VolunteerSection } from '../components/events/VolunteerSection';
import { RsvpSection, RsvpList } from '../components/events/RsvpSection';
import { isSafeExternalUrl } from '../utils/url';

export function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data: event, isLoading, error } = useEvent(eventId || '');
  const { currentTeam } = useTeam();
  const { user } = useAuth();
  const toast = useToastActions();
  const deleteEvent = useDeleteEvent();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRsvpList, setShowRsvpList] = useState(false);

  const isCoach = currentTeam?.coach_id === user?.id || currentTeam?.role === 'coach';
  const canManagePracticePlans = isCoach || currentTeam?.role === 'assistant';
  const { data: practicePlan } = usePracticePlanForEvent(
    canManagePracticePlans ? eventId || '' : ''
  );

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const handleDelete = async () => {
    if (!event || !currentTeam) return;

    try {
      await deleteEvent.mutateAsync({ eventId: event.id, teamId: currentTeam.id });
      toast.success('Event deleted successfully');
      window.history.back();
    } catch {
      toast.error('Failed to delete event');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <p className="text-gray-700 dark:text-gray-300 mb-4">Event not found</p>
            <Link to="/events">
              <Button>Back to Events</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getTypeVariant = (type: string): 'primary' | 'success' | 'neutral' => {
    switch (type) {
      case 'game':
        return 'primary';
      case 'practice':
        return 'success';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Back button */}
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-text mb-6"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Events
        </Link>

        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <Badge variant={getTypeVariant(event.type)} className="mb-2">
                {event.type}
              </Badge>
              <h1 className="text-2xl font-display font-bold text-text">{event.title}</h1>
              {event.opponent && (
                <p className="text-sm text-gray-600 dark:text-gray-400">Opponent: {event.opponent}</p>
              )}
            </div>
            {isCoach && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowEditModal(true)}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  Delete
                </Button>
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 mb-4">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(event.start_time)}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 mb-4">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              {formatTime(event.start_time)}
              {event.end_time && ` - ${formatTime(event.end_time)}`}
            </span>
          </div>

          {/* Location */}
          {event.location && (
            <div className="flex items-start gap-2 text-gray-700 dark:text-gray-300 mb-4">
              <svg className="w-5 h-5 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <div>
                <p>{event.location}</p>
                {event.location_url && isSafeExternalUrl(event.location_url) && (
                  <a
                    href={event.location_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-sm"
                  >
                    View on map
                  </a>
                )}
              </div>
            </div>
          )}

          {/* RSVP Deadline */}
          {event.rsvp_deadline && (
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>RSVP by {formatDate(event.rsvp_deadline)}</span>
            </div>
          )}
        </div>

        {/* RSVP Section */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-lg font-bold text-text mb-4">Your Response</h2>
          <RsvpSection eventId={event.id} rsvpDeadline={event.rsvp_deadline} />
        </div>

        {/* RSVP List Toggle */}
        <button
          onClick={() => setShowRsvpList(!showRsvpList)}
          className="w-full bg-white rounded-2xl shadow p-4 mb-6 flex items-center justify-between"
        >
          <span className="font-medium text-text">View RSVPs</span>
          <svg
            className={`w-5 h-5 text-gray-600 transition-transform ${showRsvpList ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showRsvpList && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="text-lg font-bold text-text mb-4">Who's Going</h2>
            <RsvpList eventId={event.id} />
          </div>
        )}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-lg font-bold text-text mb-4">Volunteers</h2>
          <VolunteerSection eventId={event.id} canManage={isCoach || currentTeam?.role === 'assistant'} />
        </div>

        {event.type === 'practice' && practicePlan && canManagePracticePlans && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-text">Practice Plan</h2>
              <Link to="/practice-plans" className="text-sm text-primary hover:underline">
                Manage plans
              </Link>
            </div>
            {practicePlan.description && (
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{practicePlan.description}</p>
            )}
            <div className="space-y-3">
              {practicePlan.drills.map((drill, index) => (
                <div key={drill.id} className="flex items-start gap-3">
                  <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-text">{drill.name}</p>
                      {drill.duration_minutes && (
                        <span className="text-sm text-primary">{drill.duration_minutes}m</span>
                      )}
                    </div>
                    {drill.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{drill.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-lg font-bold text-text mb-4">Comments</h2>
          <EventComments eventId={event.id} canModerate={isCoach || currentTeam?.role === 'assistant'} />
        </div>

        {/* Notes */}
        {event.notes && (
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-bold text-text mb-2">Notes</h2>
            <p className="text-gray-600 whitespace-pre-wrap">{event.notes}</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <EventFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        event={event}
        onSuccess={() => setShowEditModal(false)}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-text mb-2">Delete Event?</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              This will permanently delete this event and all associated RSVPs.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={handleDelete}
                isLoading={deleteEvent.isPending}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

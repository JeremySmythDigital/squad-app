import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTeam } from '../hooks/useTeam';
import { useEvents } from '../hooks/useEvents';
import { useRsvpCounts } from '../hooks/useRsvp';
import { Button, Card, Badge } from '../components/ui';
import { EventFormModal } from '../components/events/EventFormModal';
import { CalendarModal } from '../components/events/CalendarModal';

type EventFilter = 'all' | 'upcoming' | 'past';

export function EventsPage() {
  const { currentTeam } = useTeam();
  const { data: events, isLoading } = useEvents(currentTeam?.id || '');
  const [filter, setFilter] = useState<EventFilter>('upcoming');
  const [showEventModal, setShowEventModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const now = new Date();

  const filteredEvents = events?.filter((event) => {
    const eventDate = new Date(event.start_time);
    if (filter === 'upcoming') return eventDate >= now;
    if (filter === 'past') return eventDate < now;
    return true;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return {
      month: months[date.getMonth()],
      day: date.getDate(),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
  };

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // No team yet
  if (!currentTeam) {
    return (
      <div className="min-h-screen bg-background p-6">
        <h1 className="text-2xl font-display font-bold text-text mb-6">Schedule</h1>
        <Card className="max-w-md mx-auto mt-8">
          <div className="py-12 text-center">
            <p className="text-gray-700 dark:text-gray-300 mb-4">Join or create a team to see events.</p>
            <Link to="/onboarding">
              <Button>Get Started</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-text">Schedule</h1>
            <p className="text-gray-600 text-sm">{currentTeam.name}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowCalendarModal(true)}>
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Export
            </Button>
            <Button size="sm" onClick={() => setShowEventModal(true)}>
              + Add Event
            </Button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'upcoming'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('past')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'past'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Past
          </button>
        </div>

        <div className="space-y-4">
          {filteredEvents?.map((event) => {
            const dateInfo = formatDate(event.start_time);
            return (
              <Link key={event.id} to={`/events/${event.id}`}>
                <EventCard
                  event={event}
                  dateInfo={dateInfo}
                  typeVariant={getTypeVariant(event.type)}
                />
              </Link>
            );
          })}

          {filteredEvents?.length === 0 && (
            <div className="text-center py-12 text-gray-600 dark:text-gray-400">
              <p>No events {filter === 'upcoming' ? 'scheduled' : filter === 'past' ? 'in the past' : 'found'}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setShowEventModal(true)}
              >
                Create an Event
              </Button>
            </div>
          )}
        </div>
      </div>

      <EventFormModal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        onSuccess={() => setShowEventModal(false)}
      />

      <CalendarModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
      />
    </div>
  );
}

interface EventCardProps {
  event: {
    id: string;
    title: string;
    type: string;
    start_time: string;
    location: string | null;
  };
  dateInfo: { month: string; day: number; time: string };
  typeVariant: 'primary' | 'success' | 'neutral';
}

function EventCard({ event, dateInfo, typeVariant }: EventCardProps) {
  const { data: counts } = useRsvpCounts(event.id);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
            <span className="text-sm font-semibold text-primary">{dateInfo.month}</span>
            <span className="text-lg font-display text-text">{dateInfo.day}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={typeVariant}>{event.type}</Badge>
              <span className="text-sm text-gray-600 dark:text-gray-400">{dateInfo.time}</span>
            </div>
            <h3 className="font-medium text-text mb-1">{event.title}</h3>
            {event.location && (
              <p className="text-sm text-gray-600 dark:text-gray-400">{event.location}</p>
            )}
          </div>
          {counts && (
            <div className="text-right">
              <Badge variant="neutral">{counts.attending} RSVP</Badge>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

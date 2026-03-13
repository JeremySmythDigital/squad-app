import { Link } from 'react-router-dom';
import { useTeam } from '../hooks/useTeam';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { useRsvpCounts } from '../hooks/useRsvp';
import { usePracticePlans } from '../hooks/usePracticePlans';
import { useAnnouncements, useMarkAnnouncementRead } from '../hooks/useAnnouncements';
import type { RsvpCounts } from '../api/rsvp';
import { Button, Card, Badge } from '../components/ui';
import { TeamSwitcher } from '../components/common/TeamSwitcher';
import type { Event } from '../types';

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: date.getDate(),
    time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  };
}

export function DashboardPage() {
  const { currentTeam, teams, isLoading } = useTeam();
  const { user } = useAuth();
  const { data: events } = useEvents(currentTeam?.id || '');
  const { data: announcements } = useAnnouncements(currentTeam?.id || '', user?.id);
  const markAnnouncementRead = useMarkAnnouncementRead();

  const isCoach = currentTeam?.coach_id === user?.id || currentTeam?.role === 'coach';
  const canManagePracticePlans =
    currentTeam?.coach_id === user?.id ||
    currentTeam?.role === 'coach' ||
    currentTeam?.role === 'assistant';
  const { data: practicePlans } = usePracticePlans(canManagePracticePlans ? currentTeam?.id || '' : '');
  const now = new Date();
  const upcomingEvents = events?.filter((event) => new Date(event.start_time) >= now) || [];
  const nextEvent = upcomingEvents[0];
  const nextEventId = nextEvent?.id || '';
  const { data: nextEventRsvpCounts } = useRsvpCounts(nextEventId);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // No teams yet - prompt to create/join
  if (teams.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6">
        <h1 className="text-2xl font-display font-bold text-text mb-6">Dashboard</h1>
        <Card className="max-w-md mx-auto mt-8">
          <div className="py-12 text-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-text mb-2">Welcome to Squad</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">Get your team organized in minutes.</p>
            <Link to="/onboarding">
              <Button className="w-full">Get Started</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Recent announcements
  const recentAnnouncements = announcements?.slice(0, 2) || [];

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <TeamSwitcher />
          {isCoach && (
            <Link to="/events">
              <Button size="sm" variant="outline">
                + Event
              </Button>
            </Link>
          )}
        </div>

        {/* Next Event */}
        {nextEvent ? (
          <NextEventCard event={nextEvent} rsvpCounts={nextEventRsvpCounts ?? null} />
        ) : (
          <Card className="mb-6">
            <div className="p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No upcoming events</p>
              {isCoach && (
                <Link to="/events">
                  <Button size="sm">Create Event</Button>
                </Link>
              )}
            </div>
          </Card>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {canManagePracticePlans && (
            <Card>
              <div className="py-6 px-4 text-center">
                <div className="text-3xl font-display font-bold text-primary">{practicePlans?.length || 0}</div>
                <div className="text-sm text-gray-600 mt-1">Practice Plans</div>
              </div>
            </Card>
          )}
          <Card>
            <div className="py-6 px-4 text-center">
              <div className="text-3xl font-display font-bold text-amber-500">{upcomingEvents.length}</div>
              <div className="text-sm text-gray-600 mt-1">Upcoming Events</div>
            </div>
          </Card>
        </div>

        {/* Recent Announcements */}
        {recentAnnouncements.length > 0 && (
          <Card className="mb-6">
            <div className="p-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-text">Announcements</h2>
            </div>
            <div className="p-4 space-y-4">
              {recentAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  className="flex items-start gap-3 cursor-pointer"
                  onClick={() => !ann.is_read && markAnnouncementRead.mutate({ announcementId: ann.id, userId: user?.id || '' })}
                >
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {!ann.is_read && <span className="w-2 h-2 bg-primary rounded-full" />}
                      <p className="text-sm font-medium text-text truncate">{ann.title}</p>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {ann.profiles?.full_name || 'Coach'} • {formatTimeAgo(ann.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link to="/events">
            <Card className="p-4 text-center hover:bg-gray-50">
              <h3 className="text-primary font-medium mb-1">Schedule</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">View all events</p>
            </Card>
          </Link>
          <Link to="/roster">
            <Card className="p-4 text-center hover:bg-gray-50">
              <h3 className="text-primary font-medium mb-1">Roster</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">Manage players</p>
            </Card>
          </Link>
          <Link to="/announcements">
            <Card className="p-4 text-center hover:bg-gray-50">
              <h3 className="text-primary font-medium mb-1">News</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">Read updates</p>
            </Card>
          </Link>
          {canManagePracticePlans && (
            <Link to="/practice-plans">
              <Card className="p-4 text-center hover:bg-gray-50">
                <h3 className="text-primary font-medium mb-1">Plans</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Practice templates</p>
              </Card>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function NextEventCard({ event, rsvpCounts }: { event: Event; rsvpCounts: RsvpCounts | null }) {
  const dateInfo = formatDate(event.start_time);

  const getTypeVariant = (type: string): 'primary' | 'success' | 'neutral' => {
    switch (type) {
      case 'game': return 'primary';
      case 'practice': return 'success';
      default: return 'neutral';
    }
  };

  return (
    <Card className="mb-6">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-text">Next Event</h2>
      </div>
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-14 h-14 bg-primary rounded-lg flex flex-col items-center justify-center text-white">
            <span className="text-lg font-bold leading-none">{dateInfo.month}</span>
            <span className="text-xl font-display leading-none">{dateInfo.day}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={getTypeVariant(event.type)}>{event.type}</Badge>
              <Link to={`/events/${event.id}`} className="text-primary font-medium hover:underline truncate">
                {event.title}
              </Link>
            </div>
            <p className="text-gray-600 text-sm mb-2">
              {dateInfo.time}{event.location && ` - ${event.location}`}
            </p>
            {rsvpCounts && (
              <div className="flex gap-2 text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {rsvpCounts.attending} of {rsvpCounts.total} RSVP'd
                </span>
                <Link to={`/events/${event.id}`} className="text-primary hover:underline font-medium">
                  View
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

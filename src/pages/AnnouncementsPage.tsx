import { useState } from 'react';
import { useTeam } from '../hooks/useTeam';
import { useAuth } from '../hooks/useAuth';
import { useAnnouncements, useMarkAnnouncementRead } from '../hooks/useAnnouncements';
import { Button, Badge } from '../components/ui';
import { AnnouncementFormModal } from '../components/announcements/AnnouncementFormModal';

export function AnnouncementsPage() {
  const { currentTeam } = useTeam();
  const { user } = useAuth();
  const { data: announcements, isLoading } = useAnnouncements(currentTeam?.id || '', user?.id);
  const markRead = useMarkAnnouncementRead();
  const [showModal, setShowModal] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isCoach = currentTeam?.coach_id === user?.id || currentTeam?.role === 'coach';

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleMarkRead = async (announcementId: string) => {
    if (!user) return;
    try {
      await markRead.mutateAsync({ announcementId, userId: user.id });
    } catch {
      // Silently fail - not critical
    }
  };

  const toggleExpanded = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      // Mark as read when expanded
      const announcement = announcements?.find((a) => a.id === id);
      if (announcement && !announcement.is_read) {
        handleMarkRead(id);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentTeam) {
    return (
      <div className="min-h-screen bg-background p-6">
        <h1 className="text-2xl font-display font-bold text-text mb-6">Announcements</h1>
        <div className="bg-white rounded-2xl shadow p-8 text-center">
          <p className="text-gray-700 dark:text-gray-300">Join or create a team to see announcements.</p>
        </div>
      </div>
    );
  }

  // Sort: pinned first, then by date
  const sortedAnnouncements = announcements?.sort((a, b) => {
    if (a.priority && !b.priority) return -1;
    if (!a.priority && b.priority) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-text">Announcements</h1>
            <p className="text-gray-600 text-sm">{currentTeam.name}</p>
          </div>
          {isCoach && (
            <Button size="sm" onClick={() => setShowModal(true)}>
              + New
            </Button>
          )}
        </div>

        {sortedAnnouncements?.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-text mb-2">No announcements yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {isCoach ? 'Share updates with your team!' : 'Check back later for team updates.'}
            </p>
            {isCoach && (
              <Button onClick={() => setShowModal(true)}>Create Announcement</Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedAnnouncements?.map((announcement) => (
              <div
                key={announcement.id}
                className={`bg-white rounded-2xl shadow overflow-hidden ${
                  announcement.priority ? 'ring-2 ring-accent' : ''
                } ${!announcement.is_read ? 'border-l-4 border-primary' : ''}`}
              >
                <button
                  onClick={() => toggleExpanded(announcement.id)}
                  className="w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {announcement.priority && (
                        <Badge variant="accent">Pinned</Badge>
                      )}
                      {!announcement.is_read && (
                        <span className="w-2 h-2 bg-primary rounded-full"></span>
                      )}
                      <h3 className="font-medium text-text">{announcement.title}</h3>
                    </div>
                    <svg
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        expandedId === announcement.id ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>{announcement.profiles?.full_name || 'Unknown'}</span>
                    <span>•</span>
                    <span>{formatDate(announcement.created_at)}</span>
                    {announcement.read_count !== undefined && announcement.read_count > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-primary">{announcement.read_count} read</span>
                      </>
                    )}
                  </div>
                </button>

                {expandedId === announcement.id && announcement.body && (
                  <div className="px-4 pb-4">
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-gray-600 whitespace-pre-wrap">{announcement.body}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <AnnouncementFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => setShowModal(false)}
      />
    </div>
  );
}

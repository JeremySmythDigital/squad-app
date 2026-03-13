import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTeam } from '../../hooks/useTeam';
import { usePlayers } from '../../hooks/usePlayers';
import { useUserRsvps, useRsvpCounts, useUpsertRsvp, useEventRsvps } from '../../hooks/useRsvp';
import { useToastActions } from '../../hooks/useToastActions';
import { Badge, Button } from '../ui';

interface RsvpSectionProps {
  eventId: string;
  rsvpDeadline?: string | null;
}

export function RsvpSection({ eventId, rsvpDeadline }: RsvpSectionProps) {
  const { user } = useAuth();
  const { currentTeam } = useTeam();
  const { data: players = [] } = usePlayers(currentTeam?.id || '');
  const linkedPlayers = players.filter((player) => player.parents.some((parent) => parent.id === user?.id));
  const { data: userRsvps = [], isLoading: rsvpLoading } = useUserRsvps(eventId, user?.id);
  const { data: counts } = useRsvpCounts(eventId);
  const upsertRsvp = useUpsertRsvp();
  const toast = useToastActions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const isPastDeadline = rsvpDeadline && new Date(rsvpDeadline) < new Date();
  const playerRsvps = userRsvps.filter((rsvp) => rsvp.player_id);

  useEffect(() => {
    setNoteDrafts(
      Object.fromEntries(
        playerRsvps
          .filter((rsvp) => rsvp.player_id)
          .map((rsvp) => [rsvp.player_id as string, rsvp.notes || ''])
      )
    );
  }, [playerRsvps]);

  const handleRsvp = async (
    playerId: string,
    status: 'attending' | 'not_attending' | 'maybe'
  ) => {
    if (!user) {
      toast.error('Please sign in to RSVP');
      return;
    }

    setIsSubmitting(true);
    try {
      await upsertRsvp.mutateAsync({
        event_id: eventId,
        user_id: user.id,
        player_id: playerId,
        status,
        guest_count: status === 'not_attending' ? 0 : 1,
        notes: noteDrafts[playerId]?.trim() || null,
      });
      const playerName = linkedPlayers.find((player) => player.id === playerId)?.name || 'Player';
      toast.success(`${playerName} marked ${status}`);
    } catch {
      toast.error('Failed to update RSVP');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveNote = async (playerId: string) => {
    if (!user) {
      toast.error('Please sign in to save a note');
      return;
    }

    const existingRsvp = playerRsvps.find((rsvp) => rsvp.player_id === playerId);
    if (!existingRsvp) {
      toast.error('Choose an RSVP status before adding a note');
      return;
    }

    setIsSubmitting(true);
    try {
      await upsertRsvp.mutateAsync({
        event_id: eventId,
        user_id: user.id,
        player_id: playerId,
        status: existingRsvp.status,
        guest_count: existingRsvp.guest_count,
        notes: noteDrafts[playerId]?.trim() || null,
      });
      toast.success('RSVP note saved');
    } catch {
      toast.error('Failed to save note');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'attending':
        return 'bg-green-100 text-green-800 border-green-500';
      case 'not_attending':
        return 'bg-red-100 text-red-800 border-red-500';
      case 'maybe':
        return 'bg-yellow-100 text-yellow-800 border-yellow-500';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  if (rsvpLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded-lg w-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* RSVP Counts */}
      {counts && counts.total > 0 && (
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <span className="text-gray-700 dark:text-gray-300">{counts.attending} attending</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="text-gray-700 dark:text-gray-300">{counts.maybe} maybe</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span className="text-gray-700 dark:text-gray-300">{counts.not_attending} not attending</span>
          </div>
        </div>
      )}

      {/* Deadline Warning */}
      {isPastDeadline && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-800">
          RSVP deadline has passed
        </div>
      )}

      {linkedPlayers.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-4 text-sm text-gray-700 dark:text-gray-300">
          Link your child on the roster page to submit an RSVP.
        </div>
      ) : (
        <div className="space-y-3">
          {linkedPlayers.map((player) => {
            const playerRsvp = playerRsvps.find((rsvp) => rsvp.player_id === player.id);

            return (
              <div key={player.id} className="rounded-lg border border-gray-200 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-text">{player.name}</p>
                    {playerRsvp && (
                      <div className={`mt-2 inline-flex rounded-lg border px-3 py-1 text-sm ${getStatusStyle(playerRsvp.status)}`}>
                        {playerRsvp.status}
                      </div>
                    )}
                  </div>
                  {player.jersey_number && (
                    <Badge variant="neutral" className="text-xs">
                      #{player.jersey_number}
                    </Badge>
                  )}
                </div>

                {!isPastDeadline && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        variant={playerRsvp?.status === 'attending' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => handleRsvp(player.id, 'attending')}
                        disabled={isSubmitting}
                        className={playerRsvp?.status === 'attending' ? 'bg-green-600 hover:bg-green-700' : ''}
                      >
                        Attending
                      </Button>
                      <Button
                        variant={playerRsvp?.status === 'maybe' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => handleRsvp(player.id, 'maybe')}
                        disabled={isSubmitting}
                        className={playerRsvp?.status === 'maybe' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                      >
                        Maybe
                      </Button>
                      <Button
                        variant={playerRsvp?.status === 'not_attending' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => handleRsvp(player.id, 'not_attending')}
                        disabled={isSubmitting}
                        className={playerRsvp?.status === 'not_attending' ? 'bg-red-600 hover:bg-red-700' : ''}
                      >
                        Can't Go
                      </Button>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                        Note for coach (optional)
                      </label>
                      <textarea
                        value={noteDrafts[player.id] || ''}
                        onChange={(event) =>
                          setNoteDrafts((current) => ({
                            ...current,
                            [player.id]: event.target.value,
                          }))
                        }
                        rows={2}
                        maxLength={200}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                        placeholder="Late arrival, absence reason, pickup note..."
                      />
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {(noteDrafts[player.id] || '').length}/200
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSaveNote(player.id)}
                          disabled={isSubmitting}
                        >
                          Save Note
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getDisplayName(rsvp: { players: { name: string } | null; profiles: { full_name: string } | null }) {
  if (rsvp.players?.name) return rsvp.players.name;
  return rsvp.profiles?.full_name || 'Unknown';
}

function getSecondaryLabel(rsvp: {
  players: { name: string } | null;
  profiles: { full_name: string } | null;
  guest_count: number;
  notes?: string | null;
}) {
  const parentName = rsvp.players?.name ? rsvp.profiles?.full_name : null;
  if (parentName) return parentName;
  if (rsvp.guest_count > 1) return `${rsvp.guest_count} guests`;
  return null;
}

interface RsvpListProps {
  eventId: string;
}

export function RsvpList({ eventId }: RsvpListProps) {
  const { data: rsvps, isLoading } = useEventRsvps(eventId);

  if (isLoading) {
    return <div className="animate-pulse h-32 bg-gray-100 rounded-lg"></div>;
  }

  if (!rsvps || rsvps.length === 0) {
    return (
      <div className="text-center py-8 text-gray-600 dark:text-gray-400">
        No RSVPs yet
      </div>
    );
  }

  const groupedRsvps = {
    attending: rsvps.filter((r) => r.status === 'attending'),
    maybe: rsvps.filter((r) => r.status === 'maybe'),
    not_attending: rsvps.filter((r) => r.status === 'not_attending'),
  };

  return (
    <div className="space-y-6">
      {groupedRsvps.attending.length > 0 && (
        <div>
          <h4 className="font-medium text-text mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            Attending ({groupedRsvps.attending.length})
          </h4>
          <div className="space-y-2">
            {groupedRsvps.attending.map((rsvp) => {
              const secondaryLabel = getSecondaryLabel(rsvp);

              return (
                <div key={rsvp.id} className="flex items-center gap-3 py-2 px-3 bg-green-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center text-green-800 font-medium text-sm">
                    {getDisplayName(rsvp).charAt(0) || '?'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text">{getDisplayName(rsvp)}</p>
                    {secondaryLabel && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">{secondaryLabel}</p>
                    )}
                    {rsvp.notes && (
                      <p className="text-xs text-gray-500 italic">{rsvp.notes}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {groupedRsvps.maybe.length > 0 && (
        <div>
          <h4 className="font-medium text-text mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            Maybe ({groupedRsvps.maybe.length})
          </h4>
          <div className="space-y-2">
            {groupedRsvps.maybe.map((rsvp) => {
              const secondaryLabel = getSecondaryLabel(rsvp);

              return (
                <div key={rsvp.id} className="flex items-center gap-3 py-2 px-3 bg-yellow-50 rounded-lg">
                  <div className="w-8 h-8 bg-yellow-200 rounded-full flex items-center justify-center text-yellow-800 font-medium text-sm">
                    {getDisplayName(rsvp).charAt(0) || '?'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text">{getDisplayName(rsvp)}</p>
                    {secondaryLabel && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">{secondaryLabel}</p>
                    )}
                    {rsvp.notes && (
                      <p className="text-xs text-gray-500 italic">{rsvp.notes}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {groupedRsvps.not_attending.length > 0 && (
        <div>
          <h4 className="font-medium text-text mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            Not Attending ({groupedRsvps.not_attending.length})
          </h4>
          <div className="space-y-2">
            {groupedRsvps.not_attending.map((rsvp) => {
              const secondaryLabel = getSecondaryLabel(rsvp);

              return (
                <div key={rsvp.id} className="flex items-center gap-3 py-2 px-3 bg-red-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-200 rounded-full flex items-center justify-center text-red-800 font-medium text-sm">
                    {getDisplayName(rsvp).charAt(0) || '?'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text">{getDisplayName(rsvp)}</p>
                    {secondaryLabel && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">{secondaryLabel}</p>
                    )}
                    {rsvp.notes && (
                      <p className="text-xs text-gray-500 italic">{rsvp.notes}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

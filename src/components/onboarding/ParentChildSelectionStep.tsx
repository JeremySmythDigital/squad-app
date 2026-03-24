import { useState } from 'react';
import { useLinkPlayerParent, usePlayers } from '../../hooks/usePlayers';
import { useAuth } from '../../hooks/useAuth';
import { Button, Card } from '../ui';

interface ParentChildSelectionStepProps {
  teamId: string;
  onComplete: () => void;
}

export function ParentChildSelectionStep({ teamId, onComplete }: ParentChildSelectionStepProps) {
  const { user } = useAuth();
  const { data: players = [], isLoading } = usePlayers(teamId);
  const linkPlayerParent = useLinkPlayerParent();
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);

  const togglePlayer = (playerId: string) => {
    setSelectedPlayerIds((current) =>
      current.includes(playerId)
        ? current.filter((id) => id !== playerId)
        : [...current, playerId]
    );
  };

  const handleComplete = async () => {
    if (!user) return;

    await Promise.all(
      selectedPlayerIds.map((playerId) =>
        linkPlayerParent.mutateAsync({
          teamId,
          playerId,
          parentId: user.id,
          relationship: 'guardian',
        })
      )
    );

    onComplete();
  };

  if (isLoading) {
    return (
      <Card>
        <div className="p-6 text-center text-gray-600 dark:text-gray-400">Loading roster...</div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-4 p-6">
        <div>
          <h2 className="text-lg font-bold text-text mb-1">Which players are yours?</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300">Link your children now so RSVP and reminders work correctly.</p>
        </div>
        {players.length === 0 ? (
          <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700 dark:text-gray-300">
            Your coach has not added players yet. You can finish now and link players later from the roster.
          </div>
        ) : (
          <div className="space-y-2">
            {players.map((player) => (
              <label
                key={player.id}
                className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3"
              >
                <input
                  type="checkbox"
                  checked={selectedPlayerIds.includes(player.id)}
                  onChange={() => togglePlayer(player.id)}
                />
                <span className="font-medium text-text">{player.name}</span>
              </label>
            ))}
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onComplete}>
            Finish Later
          </Button>
          <Button
            className="flex-1"
            onClick={handleComplete}
            disabled={players.length > 0 && selectedPlayerIds.length === 0}
            isLoading={linkPlayerParent.isPending}
          >
            Finish Setup
          </Button>
        </div>
      </div>
    </Card>
  );
}

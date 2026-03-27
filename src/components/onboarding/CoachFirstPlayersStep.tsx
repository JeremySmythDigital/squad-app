import { useState } from "react";
import { useCreatePlayer } from "../../hooks/usePlayers";
import { Button, Card } from "../ui";

interface CoachFirstPlayersStepProps {
  teamId: string;
  onComplete: () => void;
}

export function CoachFirstPlayersStep({
  teamId,
  onComplete,
}: CoachFirstPlayersStepProps) {
  const createPlayer = useCreatePlayer();
  const [names, setNames] = useState(["", "", ""]);

  const filledNames = names.map((name) => name.trim()).filter(Boolean);

  const handleSave = async () => {
    await Promise.all(
      filledNames.map((name) =>
        createPlayer.mutateAsync({ team_id: teamId, name }),
      ),
    );
    onComplete();
  };

  return (
    <Card>
      <div className="space-y-4 p-6">
        <div>
          <h2 className="text-lg font-bold text-text mb-1">
            Add your first players
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Add a few players now so parents can link to their children.
          </p>
        </div>
        {names.map((name, index) => (
          <input
            key={index}
            type="text"
            value={name}
            onChange={(event) => {
              const next = [...names];
              next[index] = event.target.value;
              setNames(next);
            }}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-primary"
            placeholder={`Player ${index + 1}`}
          />
        ))}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onComplete}>
            Skip for now
          </Button>
          <Button
            className="flex-1"
            onClick={handleSave}
            isLoading={createPlayer.isPending}
            disabled={filledNames.length === 0}
          >
            Save Players
          </Button>
        </div>
      </div>
    </Card>
  );
}

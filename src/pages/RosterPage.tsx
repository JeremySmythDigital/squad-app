import { useState } from 'react';
import { useTeam } from '../hooks/useTeam';
import {
  useCreatePlayer,
  useDeletePlayer,
  useLinkPlayerParent,
  usePlayers,
  useUnlinkPlayerParent,
  useUpdatePlayer,
} from '../hooks/usePlayers';
import { useAuth } from '../hooks/useAuth';
import { playerSchema, type PlayerForm } from '../schemas';
import { useToastActions } from '../hooks/useToastActions';
import type { PlayerWithParents } from '../types/database';
import { Button, Card, CardTitle, Badge } from '../components/ui';

const relationshipOptions = [
  { value: 'mother', label: 'Mother' },
  { value: 'father', label: 'Father' },
  { value: 'guardian', label: 'Guardian' },
  { value: 'other', label: 'Other' },
] as const;

type RelationshipValue = (typeof relationshipOptions)[number]['value'];

export function RosterPage() {
  const { currentTeam, teamMembers, isLoading } = useTeam();
  const { user } = useAuth();
  const { data: players = [], isLoading: playersLoading } = usePlayers(currentTeam?.id || '');
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const deletePlayer = useDeletePlayer();
  const linkPlayerParent = useLinkPlayerParent();
  const unlinkPlayerParent = useUnlinkPlayerParent();
  const toast = useToastActions();
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PlayerWithParents | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<PlayerWithParents | null>(null);
  const [linkTarget, setLinkTarget] = useState<PlayerWithParents | null>(null);
  const [relationship, setRelationship] = useState<RelationshipValue>('guardian');
  const [formState, setFormState] = useState<PlayerForm>({
    name: '',
    jerseyNumber: '',
    position: '',
    dateOfBirth: '',
    notes: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const isCoach = currentTeam?.coach_id === user?.id || teamMembers.some((member) => member.user_id === user?.id && member.role === 'coach');
  const isParentMember = teamMembers.some((member) => member.user_id === user?.id && member.role === 'parent');

  const openCreateModal = () => {
    setEditingPlayer(null);
    setFormError(null);
    setFormState({
      name: '',
      jerseyNumber: '',
      position: '',
      dateOfBirth: '',
      notes: '',
    });
    setShowPlayerModal(true);
  };

  const openEditModal = (player: PlayerWithParents) => {
    setEditingPlayer(player);
    setFormError(null);
    setFormState({
      name: player.name,
      jerseyNumber: player.jersey_number || '',
      position: player.position || '',
      dateOfBirth: player.date_of_birth || '',
      notes: player.notes || '',
    });
    setShowPlayerModal(true);
  };

  const closePlayerModal = () => {
    setShowPlayerModal(false);
    setEditingPlayer(null);
    setFormError(null);
  };

  const handleSubmitPlayer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentTeam) return;

    const parsed = playerSchema.safeParse(formState);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Please check the player details.');
      return;
    }

    const playerData = {
      name: parsed.data.name.trim(),
      jersey_number: parsed.data.jerseyNumber?.trim() || null,
      position: parsed.data.position?.trim() || null,
      date_of_birth: parsed.data.dateOfBirth || null,
      notes: parsed.data.notes?.trim() || null,
    };

    try {
      if (editingPlayer) {
        await updatePlayer.mutateAsync({
          playerId: editingPlayer.id,
          teamId: currentTeam.id,
          updates: playerData,
        });
        toast.success('Player updated');
      } else {
        await createPlayer.mutateAsync({
          team_id: currentTeam.id,
          ...playerData,
        });
        toast.success('Player added');
      }
      closePlayerModal();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to save player.');
    }
  };

  const handleDeletePlayer = async () => {
    if (!currentTeam || !deleteConfirm) return;

    try {
      await deletePlayer.mutateAsync({ playerId: deleteConfirm.id, teamId: currentTeam.id });
      toast.success('Player removed');
      setDeleteConfirm(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete player.');
    }
  };

  const openLinkModal = (player: PlayerWithParents) => {
    setLinkTarget(player);
    setRelationship('guardian');
  };

  const handleLinkPlayer = async () => {
    if (!currentTeam || !user || !linkTarget) return;

    try {
      await linkPlayerParent.mutateAsync({
        teamId: currentTeam.id,
        playerId: linkTarget.id,
        parentId: user.id,
        relationship,
      });
      toast.success('Player linked to your account');
      setLinkTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to link player.');
    }
  };

  const handleUnlinkPlayer = async (player: PlayerWithParents) => {
    if (!currentTeam || !user) return;

    try {
      await unlinkPlayerParent.mutateAsync({
        teamId: currentTeam.id,
        playerId: player.id,
        parentId: user.id,
      });
      toast.success('Player unlinked from your account');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to unlink player.');
    }
  };

  if (isLoading || playersLoading || !currentTeam) {
    return (
      <div className="min-h-screen bg-background p-6">
        <h1 className="text-2xl font-display font-bold text-text mb-6">Roster</h1>
        <div className="text-center text-gray-500 mt-8">Loading roster...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-text">Roster</h1>
            <p className="text-gray-600 text-sm">{currentTeam.name}</p>
          </div>
          {isCoach && (
            <Button size="sm" onClick={openCreateModal}>
              + Add Player
            </Button>
          )}
        </div>

        {players.length === 0 ? (
          <Card>
            <div className="p-8 text-center">
              <h3 className="text-lg font-medium text-text mb-2">No players yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {isCoach
                  ? 'Add your first player to start building the team roster.'
                  : 'The coach has not added players yet.'}
              </p>
              {isCoach && <Button onClick={openCreateModal}>Add First Player</Button>}
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {players.map((player) => (
              <Card key={player.id}>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-accent text-white rounded-full flex items-center justify-center font-display font-bold text-lg">
                    {player.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-text">{player.name}</h3>
                      {player.jersey_number && (
                        <Badge variant="neutral" className="text-xs">
                          #{player.jersey_number}
                        </Badge>
                      )}
                      {player.position && (
                        <Badge variant="neutral" className="text-xs">
                          {player.position}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {player.parents.length > 0
                        ? `Parent${player.parents.length > 1 ? 's' : ''}: ${player.parents.map((parent) => parent.full_name).join(', ')}`
                        : 'No parent linked yet'}
                    </p>
                    {player.parents.some((parent) => parent.id === user?.id) && (
                      <p className="text-xs text-primary mt-1">
                        Linked as {player.parents.find((parent) => parent.id === user?.id)?.relationship || 'parent'}
                      </p>
                    )}
                    {player.date_of_birth && (
                      <p className="text-xs text-gray-400 mt-1">
                        DOB: {new Date(player.date_of_birth).toLocaleDateString('en-US')}
                      </p>
                    )}
                  </div>
                </div>
                {isCoach && (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(player)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setDeleteConfirm(player)}>
                      Delete
                    </Button>
                  </div>
                )}
                {!isCoach && isParentMember && user && (
                  <div className="flex gap-2">
                    {player.parents.some((parent) => parent.id === user.id) ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleUnlinkPlayer(player)}
                        isLoading={unlinkPlayerParent.isPending}
                      >
                        Unlink
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openLinkModal(player)}
                      >
                        Link Me
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
            ))}
          </div>
        )}

        {/* Player stats */}
        <Card className="mt-6">
          <CardTitle className="p-4 pb-2">Team Stats</CardTitle>
          <div className="px-4 pb-4 grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-primary">{players.length}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Players</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-primary">
                {players.filter((player) => player.jersey_number).length}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">With Jersey</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-primary">
                {players.filter((player) => player.parents.length > 0).length}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Linked Parents</div>
            </div>
          </div>
        </Card>

        {showPlayerModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-4">
                  {editingPlayer ? 'Edit Player' : 'Add Player'}
                </h3>
                {formError && (
                  <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}
                <form className="space-y-4" onSubmit={handleSubmitPlayer}>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Player Name</label>
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                      placeholder="Enter player name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jersey Number (Optional)</label>
                    <input
                      type="text"
                      value={formState.jerseyNumber}
                      onChange={(event) => setFormState((current) => ({ ...current, jerseyNumber: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                      placeholder="Enter number"
                      maxLength={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Position (Optional)</label>
                    <input
                      type="text"
                      value={formState.position}
                      onChange={(event) => setFormState((current) => ({ ...current, position: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                      placeholder="e.g., Pitcher"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth (Optional)</label>
                    <input
                      type="date"
                      value={formState.dateOfBirth}
                      onChange={(event) => setFormState((current) => ({ ...current, dateOfBirth: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                    <textarea
                      value={formState.notes}
                      onChange={(event) => setFormState((current) => ({ ...current, notes: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                      rows={3}
                      placeholder="Anything the coaching staff should know"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={closePlayerModal}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1"
                      isLoading={createPlayer.isPending || updatePlayer.isPending}
                    >
                      {editingPlayer ? 'Save Changes' : 'Add Player'}
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-sm">
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-2">Delete Player?</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Remove {deleteConfirm.name} from the roster. This cannot be undone.
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    isLoading={deletePlayer.isPending}
                    onClick={handleDeletePlayer}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {linkTarget && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-sm">
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-2">Link Child</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Link {linkTarget.name} to your account so you can manage RSVPs for them.
                </p>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your relationship</label>
                <select
                  value={relationship}
                  onChange={(event) => setRelationship(event.target.value as RelationshipValue)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary mb-6"
                >
                  {relationshipOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setLinkTarget(null)}>
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleLinkPlayer}
                    isLoading={linkPlayerParent.isPending}
                  >
                    Link Player
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

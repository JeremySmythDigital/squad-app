import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  useCreateVolunteerSlot,
  useDeleteVolunteerSlot,
  useUpdateVolunteerSlot,
  useVolunteerSlots,
} from '../../hooks/useVolunteerSlots';
import { useToastActions } from '../../hooks/useToastActions';
import { Button } from '../ui';

interface VolunteerSectionProps {
  eventId: string;
  canManage: boolean;
}

const suggestedRoles = ['Snack Duty', 'First Base Coach', 'Scorekeeper', 'Drinks'] as const;

export function VolunteerSection({ eventId, canManage }: VolunteerSectionProps) {
  const { user } = useAuth();
  const { data: slots = [], isLoading } = useVolunteerSlots(eventId);
  const createSlot = useCreateVolunteerSlot();
  const updateSlot = useUpdateVolunteerSlot();
  const deleteSlot = useDeleteVolunteerSlot();
  const toast = useToastActions();
  const [newRole, setNewRole] = useState('');

  const handleCreateSlot = async () => {
    const role = newRole.trim();
    if (!role) return;

    try {
      await createSlot.mutateAsync({
        event_id: eventId,
        role,
      });
      setNewRole('');
      toast.success('Volunteer slot created');
    } catch {
      toast.error('Failed to create volunteer slot');
    }
  };

  const handleClaimSlot = async (slotId: string) => {
    if (!user) {
      toast.error('Please sign in to volunteer');
      return;
    }

    try {
      await updateSlot.mutateAsync({
        slotId,
        eventId,
        actorId: user.id,
        updates: { assigned_to: user.id },
      });
      toast.success('Volunteer slot claimed');
    } catch {
      toast.error('Failed to claim volunteer slot');
    }
  };

  const handleReleaseSlot = async (slotId: string) => {
    try {
      await updateSlot.mutateAsync({
        slotId,
        eventId,
        actorId: user?.id,
        updates: { assigned_to: null },
      });
      toast.success('Volunteer slot released');
    } catch {
      toast.error('Failed to release volunteer slot');
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await deleteSlot.mutateAsync({ slotId, eventId });
      toast.success('Volunteer slot removed');
    } catch {
      toast.error('Failed to remove volunteer slot');
    }
  };

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="rounded-lg border border-gray-200 p-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">Add volunteer slot</label>
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestedRoles.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setNewRole(role)}
                className="rounded-full border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:border-primary hover:text-primary"
              >
                {role}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newRole}
              onChange={(event) => setNewRole(event.target.value)}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
              placeholder="e.g., Dugout Helper"
            />
            <Button size="sm" onClick={handleCreateSlot} isLoading={createSlot.isPending} disabled={!newRole.trim()}>
              Add
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="animate-pulse h-24 rounded-lg bg-gray-100"></div>
      ) : slots.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
          No volunteer slots yet.
        </div>
      ) : (
        <div className="space-y-3">
          {slots.map((slot) => {
            const isAssignedToUser = slot.assigned_to === user?.id;

            return (
              <div key={slot.id} className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-text">{slot.role}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {slot.profiles?.full_name || 'Open slot'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {!slot.assigned_to && (
                      <Button size="sm" variant="outline" onClick={() => handleClaimSlot(slot.id)} isLoading={updateSlot.isPending}>
                        Sign Up
                      </Button>
                    )}
                    {isAssignedToUser && (
                      <Button size="sm" variant="ghost" onClick={() => handleReleaseSlot(slot.id)} isLoading={updateSlot.isPending}>
                        Release
                      </Button>
                    )}
                    {canManage && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteSlot(slot.id)}
                        isLoading={deleteSlot.isPending}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

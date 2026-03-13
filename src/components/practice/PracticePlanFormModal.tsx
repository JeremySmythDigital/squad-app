import { useState } from 'react';
import { useCreatePracticePlan, useUpdatePracticePlan } from '../../hooks/usePracticePlans';
import { useCreateDrillTemplate, useDrillTemplates } from '../../hooks/useDrillTemplates';
import { useToastActions } from '../../hooks/useToastActions';
import { useAuth } from '../../hooks/useAuth';
import { useTeam } from '../../hooks/useTeam';
import { useEvents } from '../../hooks/useEvents';
import { usePracticePlans } from '../../hooks/usePracticePlans';
import type { PracticePlanWithDrills } from '../../api/practicePlans';
import { Button } from '../ui';

interface DrillInput {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  equipment: string;
}

interface PracticePlanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan?: PracticePlanWithDrills | null;
  onSuccess?: () => void;
}

export function PracticePlanFormModal({ isOpen, onClose, plan, onSuccess }: PracticePlanFormModalProps) {
  const [title, setTitle] = useState(plan?.title || '');
  const [description, setDescription] = useState(plan?.description || '');
  const [eventId, setEventId] = useState(plan?.event_id || '');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [drills, setDrills] = useState<DrillInput[]>(
    plan?.drills?.map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description || '',
      duration_minutes: d.duration_minutes || 5,
      equipment: d.equipment?.join(', ') || '',
    })) || [{ id: '1', name: '', description: '', duration_minutes: 5, equipment: '' }]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createPlan = useCreatePracticePlan();
  const createDrillTemplate = useCreateDrillTemplate();
  const updatePlan = useUpdatePracticePlan();
  const toast = useToastActions();
  const { user } = useAuth();
  const { currentTeam } = useTeam();
  const { data: events = [] } = useEvents(currentTeam?.id || '');
  const { data: existingPlans = [] } = usePracticePlans(currentTeam?.id || '');
  const { data: drillTemplates = [] } = useDrillTemplates(currentTeam?.id || '');
  const canManagePracticePlans =
    currentTeam?.coach_id === user?.id ||
    currentTeam?.role === 'coach' ||
    currentTeam?.role === 'assistant';

  const isEditing = !!plan;
  const practiceEvents = events.filter((event) => event.type === 'practice');
  const linkedEventIds = new Set(
    existingPlans
      .filter((existingPlan) => existingPlan.event_id && existingPlan.id !== plan?.id)
      .map((existingPlan) => existingPlan.event_id)
  );

  const totalDuration = drills.reduce((sum, d) => sum + d.duration_minutes, 0);

  const addDrill = () => {
    setDrills([
      ...drills,
      { id: Date.now().toString(), name: '', description: '', duration_minutes: 5, equipment: '' },
    ]);
  };

  const addTemplateDrill = () => {
    const template = drillTemplates.find((item) => item.id === selectedTemplateId);
    if (!template) return;

    setDrills([
      ...drills,
      {
        id: `${template.id}-${Date.now()}`,
        name: template.name,
        description: template.description || '',
        duration_minutes: template.duration_minutes || 5,
        equipment: template.equipment?.join(', ') || '',
      },
    ]);
    setSelectedTemplateId('');
  };

  const removeDrill = (id: string) => {
    if (drills.length > 1) {
      setDrills(drills.filter((d) => d.id !== id));
    }
  };

  const updateDrill = (id: string, field: keyof DrillInput, value: string | number) => {
    setDrills(drills.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const moveDrill = (id: string, direction: 'up' | 'down') => {
    const index = drills.findIndex((d) => d.id === id);
    if (direction === 'up' && index > 0) {
      const newDrills = [...drills];
      [newDrills[index - 1], newDrills[index]] = [newDrills[index], newDrills[index - 1]];
      setDrills(newDrills);
    } else if (direction === 'down' && index < drills.length - 1) {
      const newDrills = [...drills];
      [newDrills[index], newDrills[index + 1]] = [newDrills[index + 1], newDrills[index]];
      setDrills(newDrills);
    }
  };

  const handleSaveTemplate = async (drill: DrillInput) => {
    if (!currentTeam || !user || !drill.name.trim()) {
      toast.error('Name the drill before saving it as a template');
      return;
    }

    try {
      await createDrillTemplate.mutateAsync({
        team_id: currentTeam.id,
        name: drill.name.trim(),
        description: drill.description || null,
        duration_minutes: drill.duration_minutes || null,
        equipment: drill.equipment
          ? drill.equipment.split(',').map((item) => item.trim()).filter(Boolean)
          : null,
        created_by: user.id,
      });
      toast.success('Drill template saved');
    } catch {
      toast.error('Failed to save drill template');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentTeam || !user || !canManagePracticePlans) {
      toast.error('No team selected');
      return;
    }

    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    const validDrills = drills.filter((d) => d.name.trim());
    if (validDrills.length === 0) {
      toast.error('Please add at least one drill');
      return;
    }

    setIsSubmitting(true);

    try {
      const drillInputs = validDrills.map((d) => ({
        name: d.name,
        description: d.description || null,
        duration_minutes: d.duration_minutes,
        equipment: d.equipment ? d.equipment.split(',').map((s) => s.trim()).filter(Boolean) : null,
      }));

      if (isEditing && plan) {
        await updatePlan.mutateAsync({
          planId: plan.id,
          teamId: currentTeam.id,
          updates: {
            event_id: eventId || null,
            title,
            description: description || null,
            duration_minutes: totalDuration,
          },
          drills: drillInputs,
        });
        toast.success('Practice plan updated');
      } else {
        await createPlan.mutateAsync({
          plan: {
            team_id: currentTeam.id,
            event_id: eventId || null,
            title,
            description: description || null,
            duration_minutes: totalDuration,
            created_by: user.id,
          },
          drills: drillInputs,
        });
        toast.success('Practice plan created');
      }

      onSuccess?.();
      onClose();
    } catch {
      toast.error(isEditing ? 'Failed to update practice plan' : 'Failed to create practice plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !canManagePracticePlans) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold text-text">
                {isEditing ? 'Edit Practice Plan' : 'New Practice Plan'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Title */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Pre-game Warmup"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Quick warmup routine before games..."
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Attach to Practice Event (optional)
              </label>
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              >
                <option value="">Standalone practice plan</option>
                {practiceEvents.map((practiceEvent) => (
                  <option
                    key={practiceEvent.id}
                    value={practiceEvent.id}
                    disabled={linkedEventIds.has(practiceEvent.id)}
                  >
                    {new Date(practiceEvent.start_time).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    - {practiceEvent.title}
                    {linkedEventIds.has(practiceEvent.id) ? ' (already linked)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {drillTemplates.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Add from Template</label>
                <div className="flex gap-2">
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  >
                    <option value="">Select a saved drill</option>
                    {drillTemplates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                        {template.duration_minutes ? ` (${template.duration_minutes}m)` : ''}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addTemplateDrill}
                    disabled={!selectedTemplateId}
                  >
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Drills Section */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-text">Drills</h3>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Total: {Math.floor(totalDuration / 60)}h {totalDuration % 60}m
                </span>
              </div>

              <div className="space-y-3">
                {drills.map((drill, index) => (
                  <div key={drill.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() => moveDrill(drill.id, 'up')}
                          disabled={index === 0}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDrill(drill.id, 'down')}
                          disabled={index === drills.length - 1}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                      <div className="flex-1 space-y-3">
                        <input
                          type="text"
                          value={drill.name}
                          onChange={(e) => updateDrill(drill.id, 'name', e.target.value)}
                          placeholder="Drill name"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Duration (min)</label>
                            <input
                              type="number"
                              min="1"
                              max="120"
                              value={drill.duration_minutes}
                              onChange={(e) => updateDrill(drill.id, 'duration_minutes', parseInt(e.target.value) || 5)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Equipment (comma separated)</label>
                            <input
                              type="text"
                              value={drill.equipment}
                              onChange={(e) => updateDrill(drill.id, 'equipment', e.target.value)}
                              placeholder="cones, balls"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                            />
                          </div>
                        </div>
                        <textarea
                          value={drill.description}
                          onChange={(e) => updateDrill(drill.id, 'description', e.target.value)}
                          placeholder="Instructions..."
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                        />
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSaveTemplate(drill)}
                            disabled={!drill.name.trim() || createDrillTemplate.isPending}
                          >
                            Save as Template
                          </Button>
                        </div>
                      </div>
                      {drills.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeDrill(drill.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addDrill}
                className="mt-3 w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary hover:text-primary transition-colors"
              >
                + Add Drill
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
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
                {isEditing ? 'Save Changes' : 'Create Plan'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

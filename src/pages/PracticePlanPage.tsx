import { useState } from 'react';
import { useTeam } from '../hooks/useTeam';
import { useAuth } from '../hooks/useAuth';
import { usePracticePlans, useDeletePracticePlan } from '../hooks/usePracticePlans';
import { useToastActions } from '../hooks/useToastActions';
import { Button, Card } from '../components/ui';
import { PracticePlanFormModal } from '../components/practice/PracticePlanFormModal';
import type { PracticePlanWithDrills } from '../api/practicePlans';

export function PracticePlanPage() {
  const { currentTeam } = useTeam();
  const { user } = useAuth();
  const canManagePracticePlans =
    currentTeam?.coach_id === user?.id ||
    currentTeam?.role === 'coach' ||
    currentTeam?.role === 'assistant';
  const { data: plans, isLoading } = usePracticePlans(
    canManagePracticePlans ? currentTeam?.id || '' : ''
  );
  const deletePlan = useDeletePracticePlan();
  const toast = useToastActions();
  const [showModal, setShowModal] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<PracticePlanWithDrills | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleEdit = (plan: PracticePlanWithDrills) => {
    setEditingPlan(plan);
    setShowModal(true);
  };

  const handleDelete = async (planId: string) => {
    if (!currentTeam) return;
    try {
      await deletePlan.mutateAsync({ planId, teamId: currentTeam.id });
      toast.success('Practice plan deleted');
      setDeleteConfirm(null);
    } catch {
      toast.error('Failed to delete practice plan');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPlan(null);
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours && mins) return `${hours}h ${mins}m`;
    if (hours) return `${hours}h`;
    return `${mins}m`;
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
        <h1 className="text-2xl font-display font-bold text-text mb-6">Practice Plans</h1>
        <div className="bg-white rounded-2xl shadow p-8 text-center">
          <p className="text-gray-700 dark:text-gray-300">Join or create a team to see practice plans.</p>
        </div>
      </div>
    );
  }

  if (!canManagePracticePlans) {
    return (
      <div className="min-h-screen bg-background p-6 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-display font-bold text-text">Practice Plans</h1>
            <p className="text-gray-600 text-sm">{currentTeam.name}</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <h2 className="text-lg font-medium text-text mb-2">Coach access only</h2>
            <p className="text-gray-700 dark:text-gray-300">
              Practice plans are available to coaches and assistant coaches.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-text">Practice Plans</h1>
            <p className="text-gray-600 text-sm">{currentTeam.name}</p>
          </div>
          {canManagePracticePlans && (
            <Button size="sm" onClick={() => setShowModal(true)}>
              + New Plan
            </Button>
          )}
        </div>

        {plans?.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-text mb-2">No practice plans yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Create practice plans to share with your team.
            </p>
            {canManagePracticePlans && (
              <Button onClick={() => setShowModal(true)}>Create Practice Plan</Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {plans?.map((plan) => (
              <div key={plan.id} className="bg-white rounded-2xl shadow overflow-hidden">
                <button
                  onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
                  className="w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-text mb-1">{plan.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                      {plan.events && (
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {new Date(plan.events.start_time).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          practice
                        </span>
                      )}
                      {plan.duration_minutes && (
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {formatDuration(plan.duration_minutes)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                          </svg>
                          {plan.drills.length} drill{plan.drills.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {canManagePracticePlans && (
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(plan)}>
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => setDeleteConfirm(plan.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      )}
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          expandedPlan === plan.id ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </button>

                {expandedPlan === plan.id && (
                  <div className="border-t border-gray-100 p-4">
                    {plan.description && (
                      <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                    )}
                    {plan.events && (
                      <p className="text-sm text-primary mb-4">
                        Linked to: {plan.events.title}
                      </p>
                    )}
                    <div className="space-y-3">
                      {plan.drills.map((drill, index) => (
                        <div key={drill.id} className="flex gap-3 items-start">
                          <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-medium">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-medium text-text">{drill.name}</p>
                              {drill.duration_minutes && (
                                <span className="text-sm font-mono text-primary">
                                  {drill.duration_minutes}m
                                </span>
                              )}
                            </div>
                            {drill.description && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{drill.description}</p>
                            )}
                            {drill.equipment && drill.equipment.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {drill.equipment.map((item, i) => (
                                  <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                    {item}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delete confirmation */}
                {deleteConfirm === plan.id && (
                  <div className="border-t border-gray-100 p-4 bg-red-50">
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                      Are you sure you want to delete this practice plan?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirm(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        className="bg-red-600 hover:bg-red-700"
                        onClick={() => handleDelete(plan.id)}
                        isLoading={deletePlan.isPending}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Calendar sync placeholder */}
        {plans && plans.length > 0 && (
          <Card className="mt-6">
            <div className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-text">Sync with Calendar</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Export practices to your calendar</p>
              </div>
              <Button variant="outline" size="sm">
                Export .ical
              </Button>
            </div>
          </Card>
        )}
      </div>

      <PracticePlanFormModal
        isOpen={showModal}
        onClose={handleCloseModal}
        plan={editingPlan}
        onSuccess={handleCloseModal}
      />
    </div>
  );
}

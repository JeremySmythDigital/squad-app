import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTeam, joinTeam, type TeamWithRole } from '../api/teams';
import { CoachFirstPlayersStep } from '../components/onboarding/CoachFirstPlayersStep';
import { ParentChildSelectionStep } from '../components/onboarding/ParentChildSelectionStep';
import { Button, Card } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useTeam } from '../hooks/useTeam';
import { useToastActions } from '../hooks/useToastActions';

type OnboardingAction = 'create' | 'join' | null;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { refreshTeams } = useTeam();
  const { user } = useAuth();
  const toast = useToastActions();

  const [step, setStep] = useState(1);
  const [action, setAction] = useState<OnboardingAction>(null);
  const [teamName, setTeamName] = useState('');
  const [sport, setSport] = useState('softball');
  const [season, setSeason] = useState('spring');
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdTeam, setCreatedTeam] = useState<TeamWithRole | null>(null);
  const [joinedTeam, setJoinedTeam] = useState<TeamWithRole | null>(null);

  const sports = ['softball', 'baseball', 'soccer', 't-ball', 'lacrosse', 'basketball'];
  const seasons = [
    { value: 'spring', label: 'Spring 2026' },
    { value: 'fall', label: 'Fall 2026' },
    { value: 'winter', label: 'Winter 2026' },
    { value: 'summer', label: 'Summer 2026' },
  ];

  const handleCreateTeam = async () => {
    if (!user) {
      toast.error('Please sign in first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const team = await createTeam(
        {
          name: teamName,
          sport,
          season,
          billing_owner_id: user.id,
        },
        user.id
      );
      await refreshTeams();
      setCreatedTeam(team);
      setStep(4);
      toast.success('Team created successfully');
    } catch (createError) {
      setError(getErrorMessage(createError, 'Failed to create team'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinTeam = async () => {
    if (!user) {
      toast.error('Please sign in first');
      return;
    }

    if (!inviteCode.trim()) {
      setError('Please enter an invite code');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const team = await joinTeam(inviteCode.trim(), user.id);
      await refreshTeams();
      setJoinedTeam(team);
      setStep(3);
      toast.success('Joined team successfully');
    } catch (joinError) {
      setError(getErrorMessage(joinError, 'Failed to join team. Check the invite code.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 pb-24 flex flex-col">
      <div className="max-w-md mx-auto w-full flex-1 flex flex-col justify-center">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-text mb-2">Welcome to Squad</h1>
          <p className="text-gray-700 dark:text-gray-300">Let&apos;s get your team set up.</p>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3, 4].map((stage) => (
            <div
              key={stage}
              className={`h-2 flex-1 rounded-full transition-all ${
                step >= stage ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <Card>
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-text mb-1">Create or join a team</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">Start fresh or use an invite code from your coach.</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setAction('create');
                    setStep(2);
                  }}
                  className="w-full rounded-lg border p-4 text-left transition-colors hover:border-primary"
                >
                  <p className="font-medium text-text">Create a new team</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">You&apos;ll get an invite code and add your first players next.</p>
                </button>

                <button
                  onClick={() => {
                    setAction('join');
                    setStep(2);
                  }}
                  className="w-full rounded-lg border p-4 text-left transition-colors hover:border-primary"
                >
                  <p className="font-medium text-text">Join an existing team</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Use your coach&apos;s invite code, then link your child.</p>
                </button>
              </div>
            </div>
          </Card>
        )}

        {step === 2 && action === 'create' && (
          <Card>
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-text mb-1">Team details</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">Name your team and season.</p>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  value={teamName}
                  onChange={(event) => setTeamName(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-primary"
                  placeholder="Team name"
                />
                <select
                  value={sport}
                  onChange={(event) => setSport(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-primary"
                >
                  {sports.map((item) => (
                    <option key={item} value={item}>
                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </option>
                  ))}
                </select>
                <select
                  value={season}
                  onChange={(event) => setSeason(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-primary"
                >
                  {seasons.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button className="flex-1" disabled={!teamName.trim()} onClick={() => setStep(3)}>
                  Continue
                </Button>
              </div>
            </div>
          </Card>
        )}

        {step === 2 && action === 'join' && (
          <Card>
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-text mb-1">Join a team</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">Enter the invite code from your coach.</p>
              </div>

              <input
                type="text"
                value={inviteCode}
                onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-center text-xl tracking-wider focus:ring-2 focus:ring-primary"
                placeholder="ABC123"
                maxLength={6}
              />

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  className="flex-1"
                  disabled={inviteCode.length !== 6 || isLoading}
                  isLoading={isLoading}
                  onClick={handleJoinTeam}
                >
                  Join Team
                </Button>
              </div>
            </div>
          </Card>
        )}

        {step === 3 && action === 'create' && (
          <Card>
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-text mb-1">Create your team</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">You&apos;ll add players immediately after this step.</p>
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Team</span>
                  <span className="font-medium text-text">{teamName}</span>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Sport</span>
                  <span className="font-medium text-text">{sport}</span>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Season</span>
                  <span className="font-medium text-text">
                    {seasons.find((item) => item.value === season)?.label}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button className="flex-1" onClick={handleCreateTeam} isLoading={isLoading}>
                  Create Team
                </Button>
              </div>
            </div>
          </Card>
        )}

        {step === 3 && action === 'join' && joinedTeam && (
          <ParentChildSelectionStep
            teamId={joinedTeam.id}
            onComplete={() => {
              navigate('/dashboard');
            }}
          />
        )}

        {step === 4 && action === 'create' && createdTeam && (
          <div className="space-y-6">
            <Card>
              <div className="space-y-4 p-6">
                <div>
                  <h2 className="text-lg font-bold text-text mb-1">Invite your team</h2>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Share this invite code with parents to help them join.</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-center font-mono text-2xl tracking-[0.25em] text-text">
                  {createdTeam.invite_code || '------'}
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(createdTeam.invite_code || '');
                        toast.success('Invite code copied');
                      } catch {
                        toast.error('Unable to copy invite code');
                      }
                    }}
                  >
                    Copy Code
                  </Button>
                  <Button className="flex-1" onClick={() => navigate('/dashboard')}>
                    Finish Later
                  </Button>
                </div>
              </div>
            </Card>

            <CoachFirstPlayersStep
              teamId={createdTeam.id}
              onComplete={() => {
                navigate('/dashboard');
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

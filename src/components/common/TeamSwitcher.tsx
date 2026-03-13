import { useState } from 'react';
import { useTeam } from '../../hooks/useTeam';
import type { TeamWithRole } from '../../api/teams';

export function TeamSwitcher() {
  const { teams, currentTeam, switchTeam } = useTeam();
  const [isOpen, setIsOpen] = useState(false);

  if (teams.length === 0) {
    return null;
  }

  if (teams.length === 1) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
          {currentTeam?.name?.charAt(0) || 'T'}
        </div>
        <span className="font-medium text-text">{currentTeam?.name}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
          {currentTeam?.name?.charAt(0) || 'T'}
        </div>
        <div className="text-left">
          <span className="font-medium text-text">{currentTeam?.name}</span>
          <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
            <span>{teams.length} teams</span>
            <svg
              className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-20 py-2">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Your Teams
              </p>
            </div>
            {teams.map((team: TeamWithRole) => (
              <button
                key={team.id}
                onClick={() => {
                  switchTeam(team.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors ${
                  currentTeam?.id === team.id ? 'bg-primary/5' : ''
                }`}
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {team.name.charAt(0)}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <p className="font-medium text-text truncate">{team.name}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {team.role === 'coach' ? 'Coach' : team.role === 'assistant' ? 'Assistant' : 'Parent'}
                    {team.sport && ` · ${team.sport}`}
                  </p>
                </div>
                {currentTeam?.id === team.id && (
                  <svg
                    className="w-5 h-5 text-primary flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
            <div className="border-t border-gray-100 mt-2 pt-2 px-3">
              <a
                href="/onboarding"
                className="flex items-center gap-2 text-primary hover:text-emerald-800 transition-colors py-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-medium">Create or join team</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
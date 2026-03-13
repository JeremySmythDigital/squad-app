import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTeam } from '../../hooks/useTeam';
import { NotificationBell } from './NotificationBell';

export function TopNav() {
  const { currentTeam, teams, switchTeam } = useTeam();
  const { signOut, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          {teams.length > 1 ? (
            <select
              value={currentTeam?.id || ''}
              onChange={(event) => switchTeam(event.target.value)}
              className="max-w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-text"
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          ) : (
            <>
              <p className="truncate text-sm font-semibold text-text">{currentTeam?.name || 'Squad'}</p>
              {currentTeam?.season && (
                <p className="truncate text-xs text-gray-600 dark:text-gray-400">{currentTeam.season}</p>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <NotificationBell />
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-text transition-colors hover:border-primary hover:text-primary"
              aria-label="Open profile menu"
            >
              <span className="text-sm font-semibold">
                {(user?.email || 'U').charAt(0).toUpperCase()}
              </span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-52 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                <Link
                  to="/practice-plans"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-text hover:bg-gray-50"
                >
                  Practice Plans
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-text hover:bg-gray-50"
                >
                  Settings
                </Link>
                <Link
                  to="/settings/billing"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-text hover:bg-gray-50"
                >
                  Billing
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMenuOpen(false);
                    await signOut();
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

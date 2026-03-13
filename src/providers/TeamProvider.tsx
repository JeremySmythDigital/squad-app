import { useState, useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { TeamContext } from '../hooks/team-context';
import { getUserTeams, getTeamMembers, teamKeys } from '../api/teams';

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('selectedTeamId') : null
  );

  const { data: teams = [], isLoading: teamsLoading, refetch: refetchTeams } = useQuery({
    queryKey: teamKeys.lists(),
    queryFn: () => getUserTeams(user?.id || ''),
    enabled: !!user?.id,
  });

  const currentTeam = teams.find((team) => team.id === selectedTeamId) ?? teams[0] ?? null;

  useEffect(() => {
    if (currentTeam?.id) {
      window.localStorage.setItem('selectedTeamId', currentTeam.id);
    }
  }, [currentTeam?.id]);

  const { data: teamMembers = [], isLoading: membersLoading } = useQuery({
    queryKey: currentTeam ? teamKeys.members(currentTeam.id) : [],
    queryFn: () => getTeamMembers(currentTeam?.id || ''),
    enabled: !!currentTeam?.id,
  });

  const switchTeam = useCallback(
    (teamId: string) => {
      if (teams.some((team) => team.id === teamId)) {
        setSelectedTeamId(teamId);
      }
    },
    [teams]
  );

  const refreshTeams = useCallback(async () => {
    await refetchTeams();
    if (currentTeam) {
      await queryClient.invalidateQueries({ queryKey: teamKeys.members(currentTeam.id) });
    }
  }, [currentTeam, queryClient, refetchTeams]);

  return (
    <TeamContext.Provider
      value={{
        teams,
        currentTeam,
        teamMembers,
        isLoading: teamsLoading || membersLoading,
        switchTeam,
        refreshTeams,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
}

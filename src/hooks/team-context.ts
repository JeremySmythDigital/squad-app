import { createContext } from 'react';
import type { TeamWithRole } from '../api/teams';
import type { TeamMemberWithProfile } from '../types/database';

export interface TeamContextType {
  teams: TeamWithRole[];
  currentTeam: TeamWithRole | null;
  teamMembers: TeamMemberWithProfile[];
  isLoading: boolean;
  switchTeam: (teamId: string) => void;
  refreshTeams: () => Promise<void>;
}

export const TeamContext = createContext<TeamContextType | undefined>(undefined);

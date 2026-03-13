import { useContext } from 'react';
import { TeamContext, type TeamContextType } from './team-context';

export function useTeam(): TeamContextType {
  const context = useContext(TeamContext);
  if (context === undefined) {
    throw new Error('useTeam must be used within a TeamProvider');
  }
  return context;
}

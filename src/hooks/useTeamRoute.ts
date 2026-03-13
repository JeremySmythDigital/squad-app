import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function useTeamRoute() {
  const navigate = useNavigate();
  const { teamId } = useParams<{ teamId: string }>();

  useEffect(() => {
    // Route logic for team-specific pages
    console.log('Team route params:', { teamId });
  }, [teamId]);

  return { teamId, navigate };
}

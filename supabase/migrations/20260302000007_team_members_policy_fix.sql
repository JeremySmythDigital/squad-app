-- Fix infinite recursion in team_members RLS policies

CREATE OR REPLACE FUNCTION public.is_team_member(check_team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.team_members
    WHERE team_id = check_team_id
      AND user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_team_member(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_team_member(UUID) TO authenticated;

DROP POLICY IF EXISTS "Users can view team members" ON team_members;

CREATE POLICY "Users can view team members" ON team_members
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_team_member(team_id)
    OR team_id IN (
      SELECT id
      FROM teams
      WHERE coach_id = auth.uid()
    )
  );

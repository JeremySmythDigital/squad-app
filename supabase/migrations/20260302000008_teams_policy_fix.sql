-- Fix infinite recursion between teams and team_members RLS policies

DROP POLICY IF EXISTS "Users can view their teams" ON teams;

CREATE POLICY "Users can view their teams" ON teams
  FOR SELECT USING (
    coach_id = auth.uid()
    OR public.is_team_member(id)
  );
